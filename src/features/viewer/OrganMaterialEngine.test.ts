import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { ManifestOrgan } from "@/lib/schemas";
import { OrganMaterialEngine } from "./OrganMesh";

const MOCK_ORGAN: ManifestOrgan = {
  organ_id: "left_ventricle",
  ta2_latin: "Ventriculus sinister",
  name_en: "Left ventricle",
  system: "cardiovascular",
  mesh_file: "cardiovascular_male.glb",
  node: "left_ventricle",
  path: ["Cardiovascular", "Left ventricle"],
};

describe("OrganMaterialEngine pathology rendering colors", () => {
  it("produces distinct surface and emissive colors across clinical pathology kinds", () => {
    const base = new THREE.Color("#b85d5d");

    const ischemia = OrganMaterialEngine.resolvePathologyColors("ischemia", 0.9, base);
    const effusion = OrganMaterialEngine.resolvePathologyColors("effusion", 0.9, base);
    const fibrosis = OrganMaterialEngine.resolvePathologyColors("fibrosis", 0.9, base);
    const steatosis = OrganMaterialEngine.resolvePathologyColors("steatosis", 0.6, base);
    const congestion = OrganMaterialEngine.resolvePathologyColors("congestion", 0.9, base);
    const dilation = OrganMaterialEngine.resolvePathologyColors("dilation", 0.9, base);

    expect(ischemia.surface.getHexString()).not.toBe(effusion.surface.getHexString());
    expect(effusion.surface.getHexString()).not.toBe(fibrosis.surface.getHexString());
    expect(steatosis.surface.getHexString()).not.toBe(fibrosis.surface.getHexString());
    expect(congestion.surface.getHexString()).not.toBe(dilation.surface.getHexString());
    expect(ischemia.emissiveIntensity).toBeGreaterThan(0.45);
  });

  it("clamps out-of-range severity values safely between 0 and 1", () => {
    const base = new THREE.Color("#cccccc");
    const over = OrganMaterialEngine.resolvePathologyColors("inflammation", 5, base);
    const capped = OrganMaterialEngine.resolvePathologyColors("inflammation", 1, base);
    expect(over.surface.getHexString()).toBe(capped.surface.getHexString());
    expect(over.emissiveIntensity).toBeCloseTo(capped.emissiveIntensity, 5);
  });

  it("prioritizes selection highlight tint when an organ with pathology is selected", () => {
    const unselected = OrganMaterialEngine.resolveSurfaceColor(
      MOCK_ORGAN,
      false,
      false,
      { pathology: "ischemia", severity: 0.9 },
      undefined,
      undefined,
      undefined,
      undefined,
    );
    const selected = OrganMaterialEngine.resolveSurfaceColor(
      MOCK_ORGAN,
      true,
      false,
      { pathology: "ischemia", severity: 0.9 },
      undefined,
      undefined,
      undefined,
      undefined,
    );
    expect(selected.getHexString()).not.toBe(unselected.getHexString());
  });
});
