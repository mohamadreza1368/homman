import * as THREE from "three";
import { describe, expect, it } from "vitest";

import { enhanceOrganGeometry } from "./meshQualityEngine";

describe("meshQualityEngine", () => {
  it("welds split flat-shaded triangle soups into smooth indexed manifold geometry", () => {
    const rawSphere = new THREE.SphereGeometry(1, 24, 16).toNonIndexed();
    // Simulate flat-shaded export with split vertices per triangle
    rawSphere.computeVertexNormals();
    const initialVertices = rawSphere.getAttribute("position").count;

    const enhanced = enhanceOrganGeometry(rawSphere, "digestive");
    const weldedVertices = enhanced.getAttribute("position").count;
    const normalAttr = enhanced.getAttribute("normal");

    expect(enhanced.getIndex()).not.toBeNull();
    expect(weldedVertices).toBeLessThan(initialVertices * 0.4);
    expect(normalAttr).toBeDefined();

    // Verify unit-length float32 normals
    for (let i = 0; i < Math.min(25, normalAttr.count); i++) {
      const len = Math.hypot(normalAttr.getX(i), normalAttr.getY(i), normalAttr.getZ(i));
      expect(len).toBeCloseTo(1, 3);
    }
  });

  it("caches enhanced geometry deterministically and preserves exact vertex coordinates", () => {
    const box = new THREE.IcosahedronGeometry(0.5, 2);
    const firstPos = new THREE.Vector3().fromBufferAttribute(box.getAttribute("position"), 0);

    const enhancedA = enhanceOrganGeometry(box, "skeletal");
    const enhancedB = enhanceOrganGeometry(box, "skeletal");

    expect(enhancedA).toBe(enhancedB);
    const afterPos = new THREE.Vector3().fromBufferAttribute(
      enhancedA.getAttribute("position"),
      0,
    );
    expect(afterPos.distanceTo(firstPos)).toBeLessThan(1e-5);
  });
});
