import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

import type { FocusRequest, ViewpointRequest } from "@/stores/sceneStore";
import { framingDistance, scanStance, viewDirection } from "./cameraViews";
import { studyEnvelope } from "./supply";

export interface CameraRigProps {
  focusRequest: FocusRequest | null;
  viewpoint: ViewpointRequest | null;
  centres: Map<string, THREE.Vector3>;
  centersRevision: number;
  offsets: Map<string, THREE.Vector3>;
  boxes: React.RefObject<Map<string, THREE.Box3>>;
  isolatedOrganIds: string[] | null;
  leftSign: 1 | -1;
  bounds: THREE.Box3 | null;
  finestDetail: number;
}

export function CameraRig({
  focusRequest,
  viewpoint,
  centres,
  centersRevision,
  offsets,
  boxes,
  isolatedOrganIds,
  leftSign,
  bounds,
  finestDetail,
}: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const targetGoal = useRef(new THREE.Vector3());
  const positionGoal = useRef(new THREE.Vector3());
  const { camera } = useThree();
  const lastFocusSeq = useRef(-1);
  const lastViewpointSeq = useRef(-1);
  const hasInitializedFraming = useRef(false);
  const activeEasingMode = useRef<"none" | "target" | "both">("none");

  useEffect(() => {
    if (!bounds || bounds.isEmpty() || hasInitializedFraming.current) return;
    hasInitializedFraming.current = true;

    const center = bounds.getCenter(new THREE.Vector3());
    const sz = bounds.getSize(new THREE.Vector3());
    const rad = Math.max(sz.x, sz.y, sz.z, 1e-4) * 0.5;

    const perspective = camera as THREE.PerspectiveCamera;
    const initialDistance = (rad * 2.2) / Math.tan((perspective.fov * Math.PI) / 360);

    targetGoal.current.copy(center);
    camera.position.set(center.x, center.y + rad * 0.3, center.z + initialDistance);

    perspective.near = Math.max(finestDetail / 20, 1e-5);
    perspective.far = initialDistance * 20;
    perspective.updateProjectionMatrix();

    const orbit = controlsRef.current;
    if (orbit) {
      orbit.target.copy(center);
      orbit.minDistance = Math.max(finestDetail * 1.5, 1e-4);
      orbit.maxDistance = initialDistance * 8;
      orbit.update();
    }
  }, [bounds, camera, finestDetail]);

  // Smoothly fly camera position & orbit pivot to frame and center any focused organ
  // (re-runs on centersRevision so async-loaded systems glide as soon as their GLB arrives)
  useEffect(() => {
    const orbit = controlsRef.current;
    if (!focusRequest || !orbit || focusRequest.seq === lastFocusSeq.current) return;

    const organBox = boxes.current.get(focusRequest.organId);
    const center =
      centres.get(focusRequest.organId) ??
      (organBox ? organBox.getCenter(new THREE.Vector3()) : undefined);
    if (!center) return;

    lastFocusSeq.current = focusRequest.seq;

    const nextTarget = center.clone();
    const displacement = offsets.get(focusRequest.organId);
    if (displacement) nextTarget.add(displacement);
    targetGoal.current.copy(nextTarget);

    const perspective = camera as THREE.PerspectiveCamera;
    const bodyRadius =
      bounds && !bounds.isEmpty()
        ? Math.max(...bounds.getSize(new THREE.Vector3()).toArray(), 0.5) * 0.5
        : 0.9;

    const organSize = organBox ? organBox.getSize(new THREE.Vector3()) : new THREE.Vector3(0.12, 0.12, 0.12);
    const organRadius = Math.max(organSize.x, organSize.y, organSize.z, 0.025) * 0.5;

    const rawDist = framingDistance(organRadius, perspective.fov) * 1.15;
    const minDist = Math.max(orbit.minDistance * 2.5, organRadius * 2.5, 0.16);
    const maxDist = Math.min(orbit.maxDistance, bodyRadius * 2.4);
    const desiredDist = THREE.MathUtils.clamp(rawDist, minDist, maxDist);

    // Keep the user's current horizontal azimuth while leveling vertical pitch so the organ is centered cleanly
    const currentOffset = camera.position.clone().sub(orbit.target);
    const horizLen = Math.hypot(currentOffset.x, currentOffset.z);
    const viewDir =
      horizLen > 1e-3
        ? new THREE.Vector3(currentOffset.x / horizLen, 0.16, currentOffset.z / horizLen).normalize()
        : new THREE.Vector3(0, 0.16, 1).normalize();

    positionGoal.current.copy(nextTarget).addScaledVector(viewDir, desiredDist);

    // Pause OrbitControls damping during programmatic glide so internal velocity never fights the lerp
    orbit.enableDamping = false;
    activeEasingMode.current = "both";
  }, [focusRequest, centres, centersRevision, offsets, boxes, bounds, camera]);

  useEffect(() => {
    const orbit = controlsRef.current;
    if (!viewpoint || !orbit || viewpoint.seq === lastViewpointSeq.current) return;
    lastViewpointSeq.current = viewpoint.seq;

    const perspective = camera as THREE.PerspectiveCamera;
    const relativeOffset = camera.position.clone().sub(orbit.target);
    const currentDist = Math.max(relativeOffset.length(), 1e-3);

    if (viewpoint.kind === "dolly") {
      const clampedDist = THREE.MathUtils.clamp(
        currentDist * viewpoint.factor,
        orbit.minDistance,
        orbit.maxDistance,
      );
      targetGoal.current.copy(orbit.target);
      positionGoal.current
        .copy(orbit.target)
        .add(relativeOffset.normalize().multiplyScalar(clampedDist));
    } else if (viewpoint.kind === "orient" || viewpoint.kind === "scan") {
      targetGoal.current.copy(orbit.target);
      const directionVec =
        viewpoint.kind === "scan" ? scanStance() : viewDirection(viewpoint.view, leftSign);
      positionGoal.current
        .copy(orbit.target)
        .add(directionVec.multiplyScalar(currentDist));
    } else {
      const framingBox = studyEnvelope(
        isolatedOrganIds ?? boxes.current.keys(),
        boxes.current,
      );
      if (!framingBox) return;
      const center = framingBox.getCenter(new THREE.Vector3());
      const sz = framingBox.getSize(new THREE.Vector3());
      const rad = Math.max(sz.x, sz.y, sz.z, 1e-4) * 0.5;

      targetGoal.current.copy(center);
      positionGoal.current
        .copy(center)
        .add(
          relativeOffset
            .normalize()
            .multiplyScalar(framingDistance(rad, perspective.fov)),
        );
    }

    orbit.enableDamping = false;
    activeEasingMode.current = "both";
  }, [viewpoint, camera, isolatedOrganIds, leftSign, boxes]);

  useFrame((_, delta) => {
    const orbit = controlsRef.current;
    if (!orbit || activeEasingMode.current === "none") return;

    const dt = Math.min(delta, 0.05);
    const alpha = 1 - Math.exp(-7.5 * dt);
    orbit.target.lerp(targetGoal.current, alpha);
    if (activeEasingMode.current === "both") {
      camera.position.lerp(positionGoal.current, alpha);
    }
    orbit.update();

    const isSettled =
      orbit.target.distanceToSquared(targetGoal.current) < 1e-6 &&
      (activeEasingMode.current === "target" ||
        camera.position.distanceToSquared(positionGoal.current) < 1e-6);

    if (isSettled) {
      orbit.target.copy(targetGoal.current);
      if (activeEasingMode.current === "both") {
        camera.position.copy(positionGoal.current);
      }
      orbit.update();
      orbit.enableDamping = true;
      activeEasingMode.current = "none";
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      camera={camera}
      enableDamping
      dampingFactor={0.08}
      zoomToCursor
      screenSpacePanning
      enablePan
      panSpeed={1.2}
      makeDefault
      onStart={() => {
        activeEasingMode.current = "none";
        if (controlsRef.current) {
          controlsRef.current.enableDamping = true;
        }
      }}
    />
  );
}
