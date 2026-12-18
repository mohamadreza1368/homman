import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

import { useSceneStore } from "@/stores/sceneStore";
import { backgroundTheme } from "./background";
import {
  LIGHTING_PRESETS,
  STUDIO_AMBIENT,
  STUDIO_FILL,
  STUDIO_KEY,
  STUDIO_RIM,
  studioLightDirections,
} from "./lighting";

const ENV_INTENSITY_BY_PRESET = {
  studio: 0.22,
  surgical: 0.32,
  radiology: 0.16,
} as const;

export function StudioLights() {
  const { gl, scene } = useThree();
  const background = useSceneStore((s) => s.background);
  const lightingPreset = useSceneStore((s) => s.lightingPreset ?? "studio");
  const preset = LIGHTING_PRESETS[lightingPreset] ?? LIGHTING_PRESETS.studio;

  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const fillLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);

  const forwardVec = useRef(new THREE.Vector3());
  const lightDirs = useRef(
    studioLightDirections(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0)),
  );

  // Synthesize a zero-network GPU Studio HDRI Environment Map for realistic PBR wet-tissue & osteological reflections
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);

    const previousEnvironment = scene.environment;
    scene.environment = envTarget.texture;

    roomEnv.dispose();
    pmrem.dispose();

    return () => {
      if (scene.environment === envTarget.texture) {
        scene.environment = previousEnvironment;
      }
      envTarget.dispose();
    };
  }, [gl, scene]);

  useEffect(() => {
    scene.environmentIntensity = ENV_INTENSITY_BY_PRESET[lightingPreset] ?? 0.48;
  }, [scene, lightingPreset]);

  useFrame(({ camera }) => {
    camera.getWorldDirection(forwardVec.current);
    const aimed = studioLightDirections(forwardVec.current, camera.up, lightDirs.current);
    keyLightRef.current?.position.copy(aimed.key).multiplyScalar(10);
    fillLightRef.current?.position.copy(aimed.fill).multiplyScalar(10);
    rimLightRef.current?.position.copy(aimed.rim).multiplyScalar(10);
  });

  return (
    <>
      <ambientLight
        name={STUDIO_AMBIENT}
        intensity={backgroundTheme(background).ambient * preset.ambientMultiplier * 0.38}
      />
      <hemisphereLight
        args={["#cbd5e1", "#1a130e", 0.16 * preset.ambientMultiplier]}
      />
      <directionalLight
        name={STUDIO_KEY}
        ref={keyLightRef}
        color="#fffbf2"
        intensity={preset.keyIntensity * 0.74}
      />
      <directionalLight
        name={STUDIO_FILL}
        ref={fillLightRef}
        intensity={preset.fillIntensity * 0.62}
        color={preset.fillColor}
      />
      <directionalLight
        name={STUDIO_RIM}
        ref={rimLightRef}
        intensity={preset.rimIntensity * 0.78}
        color={preset.rimColor}
      />
      <directionalLight
        position={[0, -5, 1]}
        intensity={preset.bounceIntensity * 0.65}
        color={preset.bounceColor}
      />
    </>
  );
}
