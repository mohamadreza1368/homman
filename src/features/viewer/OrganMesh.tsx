import { memo, useCallback, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, type ThreeEvent } from "@react-three/fiber";

import type { ManifestOrgan } from "@/lib/schemas";
import { GHOST_CLICK_THROUGH, type PathologyOverlay } from "@/stores/sceneStore";
import { useHeartStore } from "@/stores/heartStore";

import { pressTravelled } from "./dragGuard";
import { reportClick } from "./depthStack";
import { shouldSuppressClick } from "./areaSelect";
import { coverageColour } from "./coverage";
import { registerCarry } from "./breathCarry";
import { BREATH_ROLE, breathData, breathOnBeforeCompile } from "./breathing";
import { type BodyTone } from "./scan";
import {
  beatChamber,
  heartbeatOnBeforeCompile,
  isAtrium,
  isChamberWall,
  registerBeating,
} from "./heartbeat";
import { flowMaterial, isFlowSeed, registerFlowing, vesselFlow } from "./bloodFlow";
import {
  tissueColour,
  tissueDepthBias,
  tissueFamily,
  tissueMetalness,
  tissueOpacity,
  tissueRoughness,
} from "./palette";

export interface OrganMeshProps {
  organ: ManifestOrgan;
  geometry: THREE.BufferGeometry;
  matrix: THREE.Matrix4;
  visible: boolean;
  opacity: number;
  hovered: boolean;
  selected: boolean;
  overlay: PathologyOverlay | undefined;
  coverageTouches: number | undefined;
  coverageBusiest: number | undefined;
  probeDepth: number | undefined;
  litGlow: number | undefined;
  tone: BodyTone;
  scanBandEnabled?: boolean;
  worldBox?: THREE.Box3 | undefined;
  clippingPlanes: THREE.Plane[];
  onHover: (organId: string | null) => void;
  onSelect: (organId: string, additive: boolean) => void;
  onStudy: (organId: string, additive: boolean) => void;
  onProbe: (organIds: string[]) => void;
  onContextMenu: (organId: string, x: number, y: number) => void;
  onRegister?: (organId: string, mesh: THREE.Mesh | null, base: THREE.Matrix4) => void;
}

// ---------------------------------------------------------------------------
// Histology-Calibrated Physical Material & Curvature/SSS Shader Engine
// ---------------------------------------------------------------------------

interface HistologyOpticsProfile {
  roughness: number;
  metalness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  sheen: number;
  sheenRoughness: number;
  sheenColor: string;
  ior: number;
  envMapIntensity: number;
  sssStrength: number;
}

function resolveHistologyOptics(organ: ManifestOrgan): HistologyOpticsProfile {
  const fam = tissueFamily(organ).id;

  if (fam === "tooth") {
    return {
      roughness: 0.14,
      metalness: 0.02,
      clearcoat: 0.92,
      clearcoatRoughness: 0.08,
      sheen: 0.12,
      sheenRoughness: 0.3,
      sheenColor: "#ffffff",
      ior: 1.62,
      envMapIntensity: 0.95,
      sssStrength: 0.05,
    };
  }

  if (organ.system === "skeletal") {
    return {
      roughness: 0.46,
      metalness: 0.02,
      clearcoat: 0.18,
      clearcoatRoughness: 0.42,
      sheen: 0.22,
      sheenRoughness: 0.55,
      sheenColor: "#fff3df",
      ior: 1.54,
      envMapIntensity: 0.68,
      sssStrength: 0.055,
    };
  }

  if (organ.system === "articular" || fam === "cartilage" || fam === "ligament") {
    return {
      roughness: 0.24,
      metalness: 0.04,
      clearcoat: 0.66,
      clearcoatRoughness: 0.18,
      sheen: 0.26,
      sheenRoughness: 0.38,
      sheenColor: "#e6f4f8",
      ior: 1.44,
      envMapIntensity: 0.88,
      sssStrength: 0.085,
    };
  }

  if (organ.system === "muscular" || fam === "myocardium") {
    return {
      roughness: 0.35,
      metalness: 0.03,
      clearcoat: 0.42,
      clearcoatRoughness: 0.26,
      sheen: 0.38,
      sheenRoughness: 0.44,
      sheenColor: "#ffb0a8",
      ior: 1.41,
      envMapIntensity: 0.8,
      sssStrength: 0.155,
    };
  }

  if (
    organ.system === "cardiovascular" ||
    organ.system === "digestive" ||
    organ.system === "renal" ||
    organ.system === "respiratory" ||
    organ.system === "endocrine" ||
    organ.system === "reproductive"
  ) {
    return {
      roughness: 0.25,
      metalness: 0.04,
      clearcoat: 0.78,
      clearcoatRoughness: 0.14,
      sheen: 0.24,
      sheenRoughness: 0.35,
      sheenColor: "#ffdcd4",
      ior: 1.39,
      envMapIntensity: 0.92,
      sssStrength: 0.145,
    };
  }

  if (organ.system === "nervous" || fam === "grey-matter" || fam === "white-matter") {
    return {
      roughness: 0.38,
      metalness: 0.02,
      clearcoat: 0.36,
      clearcoatRoughness: 0.24,
      sheen: 0.3,
      sheenRoughness: 0.42,
      sheenColor: "#fff2d9",
      ior: 1.42,
      envMapIntensity: 0.76,
      sssStrength: 0.1,
    };
  }

  return {
    roughness: tissueRoughness(organ.system),
    metalness: tissueMetalness(organ.system),
    clearcoat: 0.24,
    clearcoatRoughness: 0.32,
    sheen: 0.2,
    sheenRoughness: 0.48,
    sheenColor: "#f5e6dc",
    ior: 1.42,
    envMapIntensity: 0.72,
    sssStrength: 0.09,
  };
}

export interface PathologyShaderUniforms {
  uPathologyNodular: { value: number };
  uPathologyEdema: { value: number };
}

/**
 * Injects real-time differential-geometry Cavity Ambient Occlusion (sulci/foramina/sutures),
 * osteological/organic convex ridge definition, warm biological subsurface wrap scatter,
 * grazing Fresnel contour, and procedural 3D pathology surface relief (nodular cirrhosis / edema)
 * into linear `outgoingLight` prior to ACES Filmic tone mapping.
 */
export function injectBiologicalReliefShader(
  shader: THREE.WebGLProgramParametersWithUniforms,
  sssStrength = 0.09,
  pathologyUniforms?: PathologyShaderUniforms,
) {
  const fragmentHook = "#include <opaque_fragment>";
  if (!shader.fragmentShader.includes(fragmentHook)) return;

  shader.uniforms.uBioSssStrength = { value: sssStrength };
  shader.uniforms.uPathologyNodular = pathologyUniforms?.uPathologyNodular ?? { value: 0 };
  shader.uniforms.uPathologyEdema = pathologyUniforms?.uPathologyEdema ?? { value: 0 };

  // Vertex shader: pass local position & apply 3D procedural macronodular displacement for cirrhosis/fibrosis
  const vertexHook = "#include <begin_vertex>";
  if (shader.vertexShader.includes(vertexHook)) {
    if (!shader.vertexShader.includes("varying vec3 vBioLocalPos;")) {
      shader.vertexShader = `uniform float uPathologyNodular;\nvarying vec3 vBioLocalPos;\n${shader.vertexShader}`;
    }
    const vertexRelief = [
      vertexHook,
      "vBioLocalPos = position;",
      "if (uPathologyNodular > 0.001) {",
      "  vec3 bioNp = position * 88.0;",
      "  float bioN1 = sin(bioNp.x + cos(bioNp.y * 1.3)) * cos(bioNp.y + sin(bioNp.z * 1.1)) * sin(bioNp.z + cos(bioNp.x * 1.2));",
      "  vec3 bioNp2 = position * 165.0;",
      "  float bioN2 = sin(bioNp2.x * 1.1 - bioNp2.z) * cos(bioNp2.y * 1.2 + bioNp2.x);",
      "  float bioNodule = (abs(bioN1) * 0.72 + abs(bioN2) * 0.28) - 0.34;",
      "  transformed += objectNormal * (bioNodule * uPathologyNodular * 0.0042);",
      "}",
    ].join("\n");
    shader.vertexShader = shader.vertexShader.replace(vertexHook, vertexRelief);
  }

  if (!shader.fragmentShader.includes("uniform float uBioSssStrength;")) {
    shader.fragmentShader = [
      "uniform float uBioSssStrength;",
      "uniform float uPathologyNodular;",
      "uniform float uPathologyEdema;",
      "varying vec3 vBioLocalPos;",
      shader.fragmentShader,
    ].join("\n");
  }

  const reliefCode = [
    "{",
    "  vec3 bioViewDir = normalize(vViewPosition);",
    "  vec3 bioNormal = normalize(vNormal);",
    "  vec3 bioDndx = dFdx(bioNormal);",
    "  vec3 bioDndy = dFdy(bioNormal);",
    "  vec3 bioDpdx = dFdx(-vViewPosition);",
    "  vec3 bioDpdy = dFdy(-vViewPosition);",
    "  vec3 bioTx = bioDpdx / max(length(bioDpdx), 1e-5);",
    "  vec3 bioTy = bioDpdy / max(length(bioDpdy), 1e-5);",
    "  float bioScreenCurv = clamp((length(bioDndx) + length(bioDndy)) * 1.65, 0.0, 1.0);",
    "  float bioSignedCurv = dot(bioDndx, bioTx) + dot(bioDndy, bioTy);",
    "  float bioCrevice = clamp(-bioSignedCurv * 2.15, 0.0, 1.0);",
    "  float bioRidge = clamp(bioSignedCurv * 1.45, 0.0, 1.0);",
    "  float bioNdotV = clamp(abs(dot(bioNormal, bioViewDir)), 0.0, 1.0);",
    "  float bioEdgeDepth = mix(0.76, 1.0, pow(bioNdotV, 0.48));",
    "  float bioAlpha = clamp(diffuseColor.a, 0.0, 1.0);",
    "  float bioCavityAo = (1.0 - (0.34 * bioCrevice + 0.11 * bioScreenCurv)) * bioEdgeDepth;",
    "  outgoingLight *= mix(1.0, bioCavityAo, bioAlpha);",
    "  outgoingLight += diffuseColor.rgb * (bioRidge * 0.065 * bioAlpha);",
    "  if (uPathologyNodular > 0.001) {",
    "    vec3 pNp = vBioLocalPos * 88.0;",
    "    float pN1 = abs(sin(pNp.x + cos(pNp.y * 1.3)) * cos(pNp.y + sin(pNp.z * 1.1)) * sin(pNp.z + cos(pNp.x * 1.2)));",
    "    vec3 pNp2 = vBioLocalPos * 165.0;",
    "    float pN2 = abs(sin(pNp2.x * 1.1 - pNp2.z) * cos(pNp2.y * 1.2 + pNp2.x));",
    "    float pField = pN1 * 0.72 + pN2 * 0.28;",
    "    float pSepta = smoothstep(0.28, 0.05, pField);",
    "    float pDome = smoothstep(0.32, 0.72, pField);",
    "    outgoingLight *= mix(1.0, 0.56, pSepta * uPathologyNodular * bioAlpha);",
    "    outgoingLight += vec3(0.085, 0.055, 0.015) * (pDome * uPathologyNodular * bioAlpha);",
    "  }",
    "  if (uPathologyEdema > 0.001) {",
    "    float pGloss = pow(1.0 - bioNdotV, 2.2);",
    "    outgoingLight += vec3(0.08, 0.14, 0.20) * (pGloss * uPathologyEdema * bioAlpha);",
    "  }",
    "  float bioSssWrap = pow(1.0 - bioNdotV, 2.0) * (1.0 - bioCrevice * 0.5);",
    "  vec3 bioWarmScatter = mix(diffuseColor.rgb, vec3(0.84, 0.24, 0.16), 0.35);",
    "  outgoingLight += bioWarmScatter * (bioSssWrap * uBioSssStrength * bioAlpha);",
    "  float bioRim = pow(1.0 - bioNdotV, 3.8);",
    "  outgoingLight += vec3(0.055, 0.085, 0.115) * (bioRim * 0.24 * bioAlpha);",
    "}",
    fragmentHook,
  ].join("\n");

  shader.fragmentShader = shader.fragmentShader.replace(fragmentHook, reliefCode);
}

export function biologicalContourOnBeforeCompile(
  shader: THREE.WebGLProgramParametersWithUniforms,
) {
  injectBiologicalReliefShader(shader, 0.09);
}

export class OrganMaterialEngine {
  private static readonly ACCENT_SELECT = new THREE.Color("#00a8e8");
  private static readonly WARN_PATHOLOGY = new THREE.Color("#e8a33d");
  private static readonly CRIT_PATHOLOGY = new THREE.Color("#c62828");
  private static readonly GLOW_LIT = new THREE.Color("#35e07a");
  private static readonly DEPTH_PROBE = new THREE.Color("#ffe8c4");

  private static readonly PATHOLOGY_COLORS: Array<{ pattern: RegExp; low: THREE.Color; high: THREE.Color }> = [
    { pattern: /steatos|fatty/i, low: new THREE.Color("#e8be56"), high: new THREE.Color("#b5811b") },
    { pattern: /congest|splenomegal|portal_gastro/i, low: new THREE.Color("#a8324c"), high: new THREE.Color("#5c0d24") },
    { pattern: /dilat|varic|engorg/i, low: new THREE.Color("#6c3483"), high: new THREE.Color("#3b1654") },
    { pattern: /ischemi|necros|infarct/i, low: new THREE.Color("#ad1457"), high: new THREE.Color("#4a0e1c") },
    { pattern: /inflam|infect|itis|pneumon|mening/i, low: new THREE.Color("#ff7043"), high: new THREE.Color("#d50000") },
    { pattern: /fibros|cirrhos|scleros/i, low: new THREE.Color("#b78a3d"), high: new THREE.Color("#6d4c24") },
    { pattern: /effus|edema|pneumothorax|hydro/i, low: new THREE.Color("#26c6da"), high: new THREE.Color("#01579b") },
    { pattern: /hemorrhag|dissect|aneurysm|bleed/i, low: new THREE.Color("#e53935"), high: new THREE.Color("#7f0000") },
    { pattern: /stenos|occlus|thromb|embol/i, low: new THREE.Color("#8e24aa"), high: new THREE.Color("#4a148c") },
    { pattern: /demyelin|neuro|atroph|degen/i, low: new THREE.Color("#ba68c8"), high: new THREE.Color("#6a1b9a") },
    { pattern: /stone|calcul|hypertroph|hyperplas|tumor|mass|hernia|tear/i, low: new THREE.Color("#ffb300"), high: new THREE.Color("#e65100") },
  ];

  public static resolvePathologyColors(
    pathology: string,
    severity: number,
    baseColor: THREE.Color,
  ): { surface: THREE.Color; emissive: THREE.Color; emissiveIntensity: number } {
    const s = Math.min(Math.max(severity, 0), 1);
    const match = this.PATHOLOGY_COLORS.find((entry) => entry.pattern.test(pathology));
    if (match) {
      const target = match.low.clone().lerp(match.high, s);
      const surface = baseColor.clone().lerp(target, 0.55 + s * 0.4);
      return {
        surface,
        emissive: target.clone(),
        emissiveIntensity: 0.22 + s * 0.35,
      };
    }

    const fallback =
      s <= 0.5
        ? baseColor.clone().lerp(this.WARN_PATHOLOGY, s * 2)
        : this.WARN_PATHOLOGY.clone().lerp(this.CRIT_PATHOLOGY, (s - 0.5) * 2);
    return {
      surface: fallback,
      emissive: fallback.clone(),
      emissiveIntensity: 0.18 + s * 0.3,
    };
  }

  public static resolveSurfaceColor(
    organ: ManifestOrgan,
    selected: boolean,
    hovered: boolean,
    overlay: PathologyOverlay | undefined,
    probeDepth: number | undefined,
    litGlow: number | undefined,
    coverageTouches: number | undefined,
    coverageBusiest: number | undefined,
  ): THREE.Color {
    const tint = tissueColour(organ).clone();

    if (overlay) {
      tint.copy(this.resolvePathologyColors(overlay.pathology, overlay.severity, tint).surface);
    }

    if (coverageTouches !== undefined && coverageBusiest !== undefined && coverageBusiest > 0) {
      const heat = coverageColour(coverageTouches, coverageBusiest);
      tint.lerp(heat, 0.65);
    }

    if (selected) {
      tint.lerp(this.ACCENT_SELECT, overlay ? 0.22 : 0.7);
    } else if (hovered) {
      tint.offsetHSL(0, 0.05, 0.15);
    }

    if (litGlow !== undefined && litGlow > 0) {
      tint.lerp(this.GLOW_LIT, Math.min(litGlow, 1) * 0.8);
    } else if (probeDepth !== undefined) {
      tint.lerp(this.DEPTH_PROBE, Math.max(0.2, 1 - probeDepth * 0.15));
    }

    return tint;
  }

  public static createShaderMaterial(
    organ: ManifestOrgan,
    opacity: number,
    clippingPlanes: THREE.Plane[],
    chamber: string | null,
    beatUserData: unknown,
    breath: ReturnType<typeof breathData>,
  ): THREE.Material {
    const isGhost = opacity < GHOST_CLICK_THROUGH;
    const finalAlpha = Math.max(0, Math.min(1, opacity * tissueOpacity(organ)));
    const optics = resolveHistologyOptics(organ);

    const physicalMat = new THREE.MeshPhysicalMaterial({
      roughness: optics.roughness,
      metalness: optics.metalness,
      clearcoat: isGhost ? 0.1 : optics.clearcoat,
      clearcoatRoughness: optics.clearcoatRoughness,
      sheen: isGhost ? 0 : optics.sheen,
      sheenRoughness: optics.sheenRoughness,
      sheenColor: new THREE.Color(optics.sheenColor),
      ior: optics.ior,
      envMapIntensity: isGhost ? 0.35 : optics.envMapIntensity,
      transparent: finalAlpha < 0.999,
      opacity: finalAlpha,
      depthWrite: !isGhost && finalAlpha >= 0.999,
      clippingPlanes: clippingPlanes.length > 0 ? clippingPlanes : null,
      clipShadows: true,
    });

    const depthBias = tissueDepthBias(organ);
    if (depthBias !== 0) {
      physicalMat.polygonOffset = true;
      physicalMat.polygonOffsetFactor = depthBias;
      physicalMat.polygonOffsetUnits = depthBias;
    }

    const sss = isGhost ? 0.02 : optics.sssStrength;
    const pathologyUniforms: PathologyShaderUniforms = {
      uPathologyNodular: { value: 0 },
      uPathologyEdema: { value: 0 },
    };

    if (chamber !== null && beatUserData) {
      physicalMat.userData = { ...(beatUserData as Record<string, unknown>), pathologyUniforms };
      physicalMat.customProgramCacheKey = () => "hoomaan-bio-heartbeat-v3";
      physicalMat.onBeforeCompile = function (shader) {
        heartbeatOnBeforeCompile.call(this, shader);
        injectBiologicalReliefShader(shader, sss, pathologyUniforms);
      };
    } else if (breath.breathRole !== BREATH_ROLE.none) {
      physicalMat.userData = { ...breath, pathologyUniforms };
      physicalMat.customProgramCacheKey = () => `hoomaan-bio-breath-v3-${breath.breathRole}`;
      physicalMat.onBeforeCompile = function (shader) {
        breathOnBeforeCompile.call(this, shader);
        injectBiologicalReliefShader(shader, sss, pathologyUniforms);
      };
    } else {
      physicalMat.userData = { pathologyUniforms };
      physicalMat.customProgramCacheKey = () => "hoomaan-bio-static-v3";
      physicalMat.onBeforeCompile = (shader) => {
        injectBiologicalReliefShader(shader, sss, pathologyUniforms);
      };
    }

    return physicalMat;
  }
}

// ---------------------------------------------------------------------------
// Organ Physiological Deformation Hook
// ---------------------------------------------------------------------------

function useOrganPhysiology(
  meshRef: React.RefObject<THREE.Mesh | null>,
  organ: ManifestOrgan,
  worldBox?: THREE.Box3,
  geometry?: THREE.BufferGeometry,
) {
  const chamber = useMemo(() => beatChamber(organ), [organ]);
  const isHeartBeating = useHeartStore((s) => chamber !== null && s.enabled);

  const breath = useMemo(
    () => breathData(organ, worldBox, chamber !== null),
    [organ, worldBox, chamber],
  );

  const respiratoryPart = useMemo(() => {
    if (breath.breathRole === BREATH_ROLE.viscera) return "carrier" as const;
    if (breath.breathRole === BREATH_ROLE.heart) return "heart" as const;
    if (breath.breathRole !== BREATH_ROLE.vessel) return null;
    const name = organ.name_en.toLowerCase();
    if (name.includes("aorta")) return "anchor" as const;
    return name.includes("vena cava") ? ("vena cava" as const) : ("vessel" as const);
  }, [breath.breathRole, organ.name_en]);

  const beatUserData = useMemo(() => {
    if (chamber === null || !geometry) return null;
    if (!geometry.boundingBox) geometry.computeBoundingBox();
    const ctr = geometry.boundingBox?.getCenter(new THREE.Vector3()) ?? new THREE.Vector3();
    return {
      ...breath,
      organId: organ.organ_id,
      beatAtrium: isAtrium(chamber) ? 1 : 0,
      beatLeft: chamber.startsWith("left") ? 1 : 0,
      beatCentre: { value: ctr },
    };
  }, [chamber, geometry, organ.organ_id, breath]);

  const flowKind = useMemo(() => vesselFlow(organ), [organ]);
  const isFlowSeedOrgan = useMemo(
    () => (flowKind ? isFlowSeed(flowKind, organ) : false),
    [flowKind, organ],
  );

  useEffect(() => {
    const node = meshRef.current;
    if (!node) return;

    const unregisters: Array<() => void> = [];

    if (respiratoryPart !== null) {
      const unreg = registerCarry(organ.organ_id, { mesh: node, part: respiratoryPart });
      if (unreg) unregisters.push(unreg);
    }

    if (isHeartBeating && chamber !== null && beatUserData) {
      const unreg = registerBeating(organ.organ_id, {
        mesh: node,
        chamber,
        wall: isChamberWall(organ),
        centre: beatUserData.beatCentre,
      });
      if (unreg) unregisters.push(unreg);
    }

    if (flowKind) {
      const unreg = registerFlowing(organ.organ_id, {
        mesh: node,
        kind: flowKind,
        seed: isFlowSeedOrgan,
      });
      if (unreg) unregisters.push(unreg);
    }

    return () => {
      unregisters.forEach((fn) => fn());
    };
  }, [
    organ.organ_id,
    respiratoryPart,
    isHeartBeating,
    chamber,
    beatUserData,
    flowKind,
    isFlowSeedOrgan,
    meshRef,
  ]);

  return { chamber, breath, beatUserData, flowKind };
}

// ---------------------------------------------------------------------------
// 3D Organ Mesh Component
// ---------------------------------------------------------------------------

export const OrganMesh = memo(function OrganMesh({
  organ,
  geometry,
  matrix,
  visible,
  opacity,
  hovered,
  selected,
  overlay,
  coverageTouches,
  coverageBusiest,
  probeDepth,
  litGlow,
  tone: _tone,
  worldBox,
  clippingPlanes,
  onHover,
  onSelect,
  onStudy,
  onContextMenu,
  onRegister,
}: OrganMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const currentScaleRef = useRef(1);
  const scaleScratch = useMemo(
    () => ({
      tToOrigin: new THREE.Matrix4(),
      scaleMat: new THREE.Matrix4(),
      tBack: new THREE.Matrix4(),
      composed: new THREE.Matrix4(),
    }),
    [],
  );
  const localCenter = useMemo(() => {
    if (!geometry.boundingBox) geometry.computeBoundingBox();
    return geometry.boundingBox?.getCenter(new THREE.Vector3()) ?? new THREE.Vector3();
  }, [geometry]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    currentScaleRef.current = 1;
    mesh.matrix.copy(matrix);
    mesh.matrixAutoUpdate = false;
    mesh.matrixWorldNeedsUpdate = true;
    onRegister?.(organ.organ_id, mesh, matrix);

    return () => {
      onRegister?.(organ.organ_id, null, matrix);
    };
  }, [organ.organ_id, matrix, onRegister]);

  const { chamber, breath, beatUserData, flowKind } = useOrganPhysiology(
    meshRef,
    organ,
    worldBox,
    geometry,
  );

  const material = useMemo(
    () =>
      OrganMaterialEngine.createShaderMaterial(
        organ,
        1.0,
        clippingPlanes,
        chamber,
        beatUserData,
        breath,
      ),
    [organ, clippingPlanes, chamber, beatUserData, breath],
  );

  // Dispose GPU material when replaced or unmounted
  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  // Update opacity, transparency, clearcoat, depthWrite & renderOrder in-place (zero material recreation)
  useEffect(() => {
    if (!(material instanceof THREE.MeshPhysicalMaterial)) return;
    const optics = resolveHistologyOptics(organ);
    const finalAlpha = Math.max(0, Math.min(1, opacity * tissueOpacity(organ)));
    const isTranslucent = finalAlpha < 0.99;
    const isGhost = opacity < GHOST_CLICK_THROUGH;

    const prevTransparent = material.transparent;
    material.opacity = finalAlpha;
    material.transparent = isTranslucent;
    material.depthWrite = !isTranslucent && !isGhost;

    // Adapt roughness, clearcoat & procedural surface relief for gross pathology (nodular fibrosis, edema)
    const sev = overlay ? Math.min(Math.max(overlay.severity, 0), 1) : 0;
    const pattern = overlay?.surfacePattern;
    let targetRoughness = optics.roughness;
    let targetClearcoat = optics.clearcoat;
    if (pattern === "nodular" || pattern === "granular") {
      targetRoughness = Math.min(0.84, optics.roughness + 0.45 * sev);
      targetClearcoat = Math.max(0.12, optics.clearcoat * (1 - 0.72 * sev));
    } else if (pattern === "edematous") {
      targetRoughness = Math.max(0.12, optics.roughness * (1 - 0.45 * sev));
      targetClearcoat = Math.min(0.96, optics.clearcoat + 0.25 * sev);
    }

    material.roughness = targetRoughness;
    material.clearcoat = isTranslucent ? 0 : targetClearcoat;
    material.sheen = isTranslucent ? 0 : optics.sheen;
    material.envMapIntensity = isTranslucent ? 0.14 : optics.envMapIntensity;

    const pUniforms = (material.userData as { pathologyUniforms?: PathologyShaderUniforms } | undefined)
      ?.pathologyUniforms;
    if (pUniforms) {
      pUniforms.uPathologyNodular.value =
        pattern === "nodular" ? sev : pattern === "granular" ? sev * 0.65 : 0;
      pUniforms.uPathologyEdema.value = pattern === "edematous" ? sev : 0;
    }

    if (prevTransparent !== isTranslucent) {
      material.needsUpdate = true;
    }

    if (meshRef.current) {
      meshRef.current.renderOrder = isTranslucent ? 2 : 0;
    }
  }, [material, organ, opacity, overlay]);

  const isHeartBeating = useHeartStore((s) => s.enabled);
  const flowMat = useMemo(
    () => (flowKind ? flowMaterial(flowKind) : null),
    [flowKind],
  );

  useEffect(() => {
    if (!("color" in material) || !(material.color instanceof THREE.Color)) return;
    const color = OrganMaterialEngine.resolveSurfaceColor(
      organ,
      selected,
      hovered,
      overlay,
      probeDepth,
      litGlow,
      coverageTouches,
      coverageBusiest,
    );
    material.color.copy(color);

    if (material instanceof THREE.MeshStandardMaterial) {
      if (overlay) {
        const { emissive, emissiveIntensity } = OrganMaterialEngine.resolvePathologyColors(
          overlay.pathology,
          overlay.severity,
          tissueColour(organ),
        );
        material.emissive.copy(emissive);
        material.emissiveIntensity = selected ? emissiveIntensity * 0.75 : emissiveIntensity;
      } else {
        material.emissive.setHex(0x000000);
        material.emissiveIntensity = 0;
      }
    }
  }, [
    material,
    organ,
    selected,
    hovered,
    overlay,
    probeDepth,
    litGlow,
    coverageTouches,
    coverageBusiest,
  ]);

  useFrame(({ clock }, delta) => {
    // 1. Smooth volumetric pathology scaling (e.g. cirrhotic liver shrinkage, splenomegaly, portal dilation)
    const mesh = meshRef.current;
    const targetScale = overlay?.scaleMultiplier ?? 1;
    if (mesh && Math.abs(currentScaleRef.current - targetScale) > 0.0008) {
      const alpha = Math.min(1, Math.max(0.05, delta * 6.5));
      const next = currentScaleRef.current + (targetScale - currentScaleRef.current) * alpha;
      if (Math.abs(next - targetScale) < 0.0012) {
        currentScaleRef.current = targetScale;
      } else {
        currentScaleRef.current = next;
      }

      if (Math.abs(currentScaleRef.current - 1) < 0.0005 && targetScale === 1) {
        mesh.matrix.copy(matrix);
      } else {
        const s = currentScaleRef.current;
        scaleScratch.tBack.makeTranslation(localCenter.x, localCenter.y, localCenter.z);
        scaleScratch.scaleMat.makeScale(s, s, s);
        scaleScratch.tToOrigin.makeTranslation(-localCenter.x, -localCenter.y, -localCenter.z);
        scaleScratch.composed
          .copy(matrix)
          .multiply(scaleScratch.tBack)
          .multiply(scaleScratch.scaleMat)
          .multiply(scaleScratch.tToOrigin);
        mesh.matrix.copy(scaleScratch.composed);
      }
      mesh.matrixWorldNeedsUpdate = true;
    }

    // 2. Subtle emissive pulse for acute/vascular/hemorrhagic pathologies
    if (!overlay || selected || !(material instanceof THREE.MeshStandardMaterial)) return;
    if (!/inflam|ischemi|hemorrhag|effus|stenos|necros|infarct|dilat|congest/i.test(overlay.pathology)) return;
    const baseIntensity = 0.2 + Math.min(Math.max(overlay.severity, 0), 1) * 0.32;
    const pulse = Math.sin(clock.elapsedTime * 3.4) * 0.14;
    material.emissiveIntensity = Math.max(0.08, baseIntensity + pulse);
  });

  const handleClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      if (pressTravelled() || shouldSuppressClick()) return;

      reportClick();

      if (e.nativeEvent.altKey) {
        onStudy(organ.organ_id, e.nativeEvent.shiftKey);
      } else {
        onSelect(organ.organ_id, e.nativeEvent.shiftKey);
      }
    },
    [organ.organ_id, onSelect, onStudy],
  );

  const handlePointerOver = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      onHover(organ.organ_id);
    },
    [organ.organ_id, onHover],
  );

  const handlePointerOut = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      onHover(null);
    },
    [onHover],
  );

  const handleContextMenu = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      onContextMenu(organ.organ_id, e.clientX, e.clientY);
    },
    [organ.organ_id, onContextMenu],
  );

  if (!visible) return null;

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={material}
      matrix={matrix}
      matrixAutoUpdate={false}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onContextMenu={handleContextMenu}
    >
      {flowMat && isHeartBeating && (
        <mesh
          geometry={geometry}
          material={flowMat}
          raycast={() => null}
          renderOrder={3}
        />
      )}
    </mesh>
  );
});
