import { create } from "zustand";

import type { AnatomicalSystem, ManifestOrgan } from "@/lib/schemas";
import {
  applySingleSelection,
  applyAdditiveSelection,
  enterIsolation,
  getNextTransparencyStep,
} from "@/features/viewer/selectionEngine";
import { sameStack } from "@/features/viewer/depthStack";
import { tissueFamily } from "@/features/viewer/palette";
import { MAX_EXPLODE, nextExplodeStop } from "@/features/viewer/explode";
import { nextBodyTone } from "@/features/viewer/scan";
import { resolvePedicleMembers } from "@/features/viewer/pedicleCatalog";
import { getSurgicalSpace, resolveSurgicalSpaceOrgans } from "@/features/anatomy/surgicalSpacesCatalog";
import { enrichManifestWithSupplementaryOrgans } from "@/features/anatomy/supplementaryOrgans";
import { startHeartRhythm } from "./heartStore";
import {
  GLASS_OPACITY,
  initialViewState,
  type SceneStore,
} from "./sceneStoreTypes";
import { applySceneCommand } from "./sceneCommandHandlers";

export const XRAY_OPACITY = 0.16;
import {
  isolateGroupIn,
  regionMembers,
  resolveConstituentParts,
  supplyRequestIn,
} from "./sceneUtils";

export * from "./sceneStoreTypes";
export * from "./sceneCommandHandlers";
export * from "./sceneUtils";

/**
 * Core 3D anatomical scene and viewport state management for HOOMAAN.
 * Single source of truth for R3F rendering, anatomical layer visibility,
 * structure selection, pathology overlays, dissection levels, and camera operations.
 */
export const useSceneStore = create<SceneStore>()((set, get) => ({
  ...initialViewState,
  genderModel: "male",
  manifest: null,
  organs: {},
  hoveredOrganId: null,
  depthStack: [],
  pinnedStack: null,
  eyeTracking: true,
  depthProbeVisible: true,
  labelsVisible: false,
  hideConnective: false,
  connectiveIds: new Set<string>(),
  focusBadge: null,
  selectionHitPoints: {},
  background: "dark",
  lightingPreset: "studio",

  setManifest: (rawManifest) => {
    const manifest =
      get().genderModel === "male"
        ? enrichManifestWithSupplementaryOrgans(rawManifest)
        : rawManifest;
    const organMap: Record<string, ManifestOrgan> = {};
    const connSet = new Set<string>();
    for (const item of manifest.organs) {
      organMap[item.organ_id] = item;
      if (tissueFamily(item).id === "connective") {
        connSet.add(item.organ_id);
      }
    }
    const unstarted = manifest.systems
      .filter((s) => !s.load_on_start)
      .map((s) => s.system)
      .sort();

    set({
      manifest,
      organs: organMap,
      connectiveIds: connSet,
      hiddenSystems: unstarted,
    });
  },

  setGenderModel: (gender) =>
    set((state) =>
      state.genderModel === gender
        ? state
        : {
            ...initialViewState,
            genderModel: gender,
            manifest: null,
            organs: {},
            hoveredOrganId: null,
            depthStack: [],
            pinnedStack: null,
          },
    ),

  setHovered: (organId) => set({ hoveredOrganId: organId }),

  setDepthStack: (organIds) =>
    set((state) =>
      sameStack(state.depthStack, organIds) ? state : { depthStack: organIds },
    ),

  clearDepthStack: () =>
    set((state) => (state.depthStack.length === 0 ? state : { depthStack: [] })),

  pinDepthStack: () =>
    set((state) =>
      state.depthStack.length > 0 ? { pinnedStack: state.depthStack } : state,
    ),

  unpinDepthStack: () =>
    set((state) => (state.pinnedStack === null ? state : { pinnedStack: null })),

  dismissDepthStack: () => set({ depthStack: [], pinnedStack: null }),

  selectFromViewport: (organId, additive = false, hitPoint) => {
    get().selectOrgan(organId, additive, hitPoint);
    if (organId !== null) {
      get().pinDepthStack();
    }
  },

  setEyeTracking: (enabled) => set({ eyeTracking: enabled }),
  setDepthProbeVisible: (visible) => set({ depthProbeVisible: visible }),
  setLabelsVisible: (visible) => set({ labelsVisible: visible }),
  setHideConnective: (hidden) => set({ hideConnective: hidden }),
  cycleBodyTone: () => set((state) => ({ bodyTone: nextBodyTone(state.bodyTone) })),
  setBackground: (mode) => set({ background: mode }),
  setLightingPreset: (preset) => set({ lightingPreset: preset }),

  restoreView: (pref) =>
    set((state) => ({
      hiddenSystems: pref.hiddenSystems ? [...pref.hiddenSystems].sort() : state.hiddenSystems,
      systemOpacity: pref.systemOpacity ?? state.systemOpacity,
      eyeTracking: pref.eyeTracking ?? state.eyeTracking,
      depthProbeVisible: pref.depthProbeVisible ?? state.depthProbeVisible,
      labelsVisible: pref.labelsVisible ?? state.labelsVisible,
      hideConnective: pref.hideConnective ?? state.hideConnective,
      background: pref.background ?? state.background,
    })),

  selectOrgan: (organId, additive = false, hitPoint) =>
    set((state) => {
      const currentSelection = new Set(state.selectedOrganIds);
      const nextSelection = additive
        ? (organId ? applyAdditiveSelection(currentSelection, organId) : currentSelection)
        : applySingleSelection(organId);

      const nextHitPoints = additive ? { ...(state.selectionHitPoints ?? {}) } : {};
      if (organId && hitPoint) {
        nextHitPoints[organId] = hitPoint;
      }

      return {
        selectedOrganIds: Array.from(nextSelection),
        selectionHitPoints: nextHitPoints,
      };
    }),

  selectMany: (organIds) =>
    set((state) => ({
      selectedOrganIds: organIds.filter((id) => id in state.organs),
    })),

  addToSelection: (organIds) =>
    set((state) => {
      let active = new Set(state.selectedOrganIds);
      for (const id of organIds) {
        if (id in state.organs) active = applyAdditiveSelection(active, id);
      }
      return { selectedOrganIds: Array.from(active) };
    }),

  clearSelection: () => set({ selectedOrganIds: [], pinnedStack: null }),
  setCaseMarks: (marks) => set({ caseMarks: marks }),

  isolateSelection: () =>
    set((state) => {
      if (state.selectedOrganIds.length === 0) return state;
      const isolatedSet = enterIsolation(state.selectedOrganIds);
      return { isolatedOrganIds: Array.from(isolatedSet) };
    }),

  hideSelection: () =>
    set((state) => {
      if (state.selectedOrganIds.length === 0) return state;
      const setIds = new Set([...state.hiddenOrganIds, ...state.selectedOrganIds]);
      return {
        hiddenOrganIds: Array.from(setIds),
        selectedOrganIds: [],
      };
    }),

  unhideAll: () => set({ hiddenOrganIds: [] }),

  focusReference: (organId, index) =>
    set((state) => ({
      ...applySceneCommand(state, { action: "focus_organ", organ_id: organId }),
      focusBadge: { organId, index },
    })),

  applyCommand: (command) =>
    set((state) => {
      if (command.action === "isolate_group") {
        return isolateGroupIn(state, command.group) ?? state;
      }
      if (command.action === "add_supply") {
        return supplyRequestIn(state, command.kind);
      }
      if (command.action === "set_heart_rhythm") {
        startHeartRhythm(command.rhythm, command.sound ?? null);
        const filteredSystems = state.hiddenSystems.filter((sys) => sys !== "cardiovascular");
        return filteredSystems.length === state.hiddenSystems.length
          ? state
          : { hiddenSystems: filteredSystems };
      }
      return applySceneCommand(state, command);
    }),

  toggleSystem: (system) =>
    set((state) => {
      const active = new Set(state.hiddenSystems);
      if (active.has(system)) {
        active.delete(system);
      } else {
        active.add(system);
      }
      return { hiddenSystems: Array.from(active).sort() };
    }),

  soloSystem: (system) =>
    set((state) => {
      const allSystems = state.manifest?.systems.map((s) => s.system) ?? [];
      return {
        hiddenSystems: allSystems.filter((s) => s !== system).sort(),
        isolatedOrganIds: null,
        systemOpacity: {},
        xrayFocus: null,
        xrayOrganIds: null,
        xrayRevealed: [],
      };
    }),

  cycleSystemOpacity: (system) =>
    set((state) => {
      const nextMap = { ...state.systemOpacity };
      const current = nextMap[system] ?? 1.0;
      const nextOpacity = getNextTransparencyStep(current);
      if (nextOpacity >= 1.0) {
        delete nextMap[system];
      } else {
        nextMap[system] = nextOpacity;
      }
      return {
        systemOpacity: nextMap,
        xrayFocus: null,
        xrayOrganIds: null,
      };
    }),

  cycleGroupOpacity: (systems) =>
    set((state) => {
      if (systems.length === 0) return state;
      const nextMap = { ...state.systemOpacity };
      const primaryCurrent = nextMap[systems[0]!] ?? 1.0;
      const nextOpacity = getNextTransparencyStep(primaryCurrent);
      for (const sys of systems) {
        if (nextOpacity >= 1.0) {
          delete nextMap[sys];
        } else {
          nextMap[sys] = nextOpacity;
        }
      }
      return {
        systemOpacity: nextMap,
        xrayFocus: null,
        xrayOrganIds: null,
      };
    }),

  xraySelection: () =>
    set((state) => {
      if (state.selectedOrganIds.length === 0) return state;
      const isAlreadySame =
        state.xrayOrganIds !== null &&
        state.xrayOrganIds.length === state.selectedOrganIds.length &&
        state.selectedOrganIds.every((id) => state.xrayOrganIds?.includes(id));

      if (isAlreadySame) {
        const restoredHidden = new Set(state.hiddenSystems);
        for (const s of state.xrayRevealed) restoredHidden.add(s);
        return {
          systemOpacity: {},
          xrayFocus: null,
          xrayOrganIds: null,
          xrayRevealed: [],
          hiddenSystems: Array.from(restoredHidden).sort(),
        };
      }

      return {
        xrayOrganIds: [...state.selectedOrganIds],
        xrayFocus: null,
        isolatedOrganIds: null,
      };
    }),

  xraySystem: (system) =>
    set((state) => {
      const allSystems = state.manifest?.systems.map((s) => s.system) ?? [];
      if (allSystems.length === 0) return state;

      // Toggle OFF cleanly: restore opacity and re-hide ONLY systems auto-revealed by X-ray
      if (state.xrayFocus === system || (state.xrayOrganIds !== null && state.xrayFocus === null)) {
        const restoredHidden = new Set(state.hiddenSystems);
        for (const s of state.xrayRevealed) restoredHidden.add(s);
        return {
          systemOpacity: {},
          xrayFocus: null,
          xrayOrganIds: null,
          xrayRevealed: [],
          hiddenSystems: Array.from(restoredHidden).sort(),
        };
      }

      // If specific organ(s) inside this system are selected, keep ONLY those selected organ(s) solid
      // and ghost everything else around them (including neighboring organs in the same system!)
      const selectedInSystem = state.selectedOrganIds.filter(
        (id) => state.organs[id]?.system === system,
      );
      if (selectedInSystem.length > 0) {
        const nextHidden = state.hiddenSystems.filter((s) => s !== system);
        return {
          hiddenSystems: nextHidden,
          isolatedOrganIds: null,
          systemOpacity: {},
          xrayFocus: system,
          xrayOrganIds: selectedInSystem,
          xrayRevealed: [],
        };
      }

      // System-level X-ray: ensure target system is visible, ghost all other visible systems
      const nextHiddenSet = new Set(state.hiddenSystems);
      nextHiddenSet.delete(system);
      // Clean up any previously auto-revealed X-ray context systems before computing new ones
      for (const prevRevealed of state.xrayRevealed) {
        if (prevRevealed !== system) nextHiddenSet.add(prevRevealed);
      }

      const otherVisibleSystems = allSystems.filter(
        (s) => s !== system && !nextHiddenSet.has(s),
      );
      const newlyRevealed: AnatomicalSystem[] = [];

      // If no surrounding system is currently visible:
      // - For non-skeletal systems, reveal skeletal as a translucent anatomical reference cage
      // - For skeletal alone, ghost skeletal itself so the user gets immediate X-ray feedback
      const xrayMap: Partial<Record<AnatomicalSystem, number>> = {};
      if (otherVisibleSystems.length === 0) {
        if (system !== "skeletal" && allSystems.includes("skeletal")) {
          nextHiddenSet.delete("skeletal");
          newlyRevealed.push("skeletal");
          xrayMap.skeletal = XRAY_OPACITY;
        } else {
          xrayMap[system] = XRAY_OPACITY;
        }
      } else {
        for (const s of allSystems) {
          if (s !== system) {
            xrayMap[s] = XRAY_OPACITY;
          }
        }
      }

      return {
        hiddenSystems: Array.from(nextHiddenSet).sort(),
        isolatedOrganIds: null,
        systemOpacity: xrayMap,
        xrayFocus: system,
        xrayOrganIds: null,
        xrayRevealed: newlyRevealed,
      };
    }),

  clearGhosting: () =>
    set((state) => {
      const restoredHidden = new Set(state.hiddenSystems);
      for (const s of state.xrayRevealed) restoredHidden.add(s);
      return {
        systemOpacity: {},
        xrayFocus: null,
        xrayOrganIds: null,
        xrayRevealed: [],
        hiddenSystems: Array.from(restoredHidden).sort(),
      };
    }),

  glassBody: () =>
    set((state) => {
      const allSystems = state.manifest?.systems.map((s) => s.system) ?? [];
      const isAlreadyGlass =
        allSystems.length > 0 && allSystems.every((s) => state.systemOpacity[s] === GLASS_OPACITY);
      if (isAlreadyGlass) {
        return { systemOpacity: {}, xrayFocus: null, xrayOrganIds: null };
      }

      const glassMap: Partial<Record<AnatomicalSystem, number>> = {};
      for (const s of allSystems) {
        glassMap[s] = GLASS_OPACITY;
      }
      return { systemOpacity: glassMap, xrayFocus: null, xrayOrganIds: null };
    }),

  setExplode: (factor) =>
    set({
      explode: Number.isFinite(factor) ? Math.min(Math.max(factor, 0), MAX_EXPLODE) : 0,
    }),

  cycleExplode: () => set((state) => ({ explode: nextExplodeStop(state.explode) })),

  disassembleSelection: () =>
    set((state) => {
      if (state.disassembledGroup !== null) {
        return {
          explode: 0,
          isolatedOrganIds: null,
          liverSegmentsMode: state.disassembledGroup.prevLiverSegmentsMode,
          disassembledGroup: null,
        };
      }

      if (state.selectedOrganIds.length === 0) return state;

      const rootOrganId = state.selectedOrganIds[state.selectedOrganIds.length - 1]!;
      let partIds: string[] = [];
      let groupLabel = "";
      let isLiverSegments = false;

      if (state.selectedOrganIds.length >= 2) {
        partIds = [...state.selectedOrganIds];
        groupLabel = `${partIds.length} structures`;
      } else {
        const resolved = resolveConstituentParts(state.organs, rootOrganId);
        partIds = resolved.partIds;
        groupLabel = resolved.groupLabel;
        isLiverSegments = resolved.isLiverSegments;
      }

      if (partIds.length < 2) return state;

      const neededSystems = new Set<AnatomicalSystem>();
      for (const id of partIds) {
        const organ = state.organs[id];
        if (organ) neededSystems.add(organ.system);
      }
      const nextHidden = state.hiddenSystems.filter((s) => !neededSystems.has(s));

      return {
        hiddenSystems: nextHidden,
        isolatedOrganIds: partIds,
        selectedOrganIds: [isLiverSegments ? partIds[0]! : rootOrganId],
        xrayFocus: null,
        xrayOrganIds: null,
        xrayRevealed: [],
        systemOpacity: {},
        liverSegmentsMode: isLiverSegments ? true : state.liverSegmentsMode,
        explode: 0.9,
        focusRequest: {
          organId: isLiverSegments ? partIds[0]! : rootOrganId,
          seq: (state.focusRequest?.seq ?? 0) + 1,
        },
        disassembledGroup: {
          label: groupLabel,
          partIds,
          rootOrganId,
          prevLiverSegmentsMode: state.liverSegmentsMode,
        },
      };
    }),

  collapseDisassembly: () =>
    set((state) => {
      if (state.disassembledGroup === null) {
        return { explode: 0 };
      }
      return {
        explode: 0,
        isolatedOrganIds: null,
        liverSegmentsMode: state.disassembledGroup.prevLiverSegmentsMode,
        disassembledGroup: null,
      };
    }),

  setHalfDissection: (mode) => set({ halfDissection: mode }),

  cycleHalfDissection: () =>
    set((state) => {
      const next =
        state.halfDissection === "off"
          ? "right"
          : state.halfDissection === "right"
            ? "left"
            : "off";
      return { halfDissection: next };
    }),

  setDissectionDepth: (depth) =>
    set({
      dissectionDepth: Math.max(0, Math.min(3, Math.round(depth))),
    }),

  cycleDissectionDepth: () =>
    set((state) => ({
      dissectionDepth: (state.dissectionDepth + 1) % 4,
    })),

  isolatePedicle: (organId) =>
    set((state) => {
      const members = resolvePedicleMembers(organId, state.organs);
      return {
        ...applySceneCommand(state, { action: "focus_organ", organ_id: organId }),
        isolatedOrganIds: members,
        selectedOrganIds: [organId],
      };
    }),

  isolateSurgicalSpace: (spaceId) =>
    set((state) => {
      const space = getSurgicalSpace(spaceId);
      if (!space) return {};
      const organIds = Object.keys(state.organs);
      const members = resolveSurgicalSpaceOrgans(space, organIds);
      const neededSystems = new Set(
        members.map((id) => state.organs[id]?.system).filter(Boolean),
      );
      const target =
        (space.targetOrganId && state.organs[space.targetOrganId] ? space.targetOrganId : undefined) ??
        members[0];
      const base = target ? applySceneCommand(state, { action: "focus_organ", organ_id: target }) : {};
      return {
        ...base,
        hiddenSystems: state.hiddenSystems.filter((s) => !neededSystems.has(s)),
        isolatedOrganIds: members.length > 0 ? members : null,
        selectedOrganIds: target ? [target] : state.selectedOrganIds,
      };
    }),

  toggleConductionSystem: () =>
    set((state) => ({ conductionSystemVisible: !state.conductionSystemVisible })),

  toggleEcgLeads: () =>
    set((state) => ({ ecgLeadsVisible: !state.ecgLeadsVisible })),

  toggleClinicalProcedures: () =>
    set((state) => ({ clinicalProceduresVisible: !state.clinicalProceduresVisible })),

  toggleLiverSegmentsMode: () =>
    set((state) => ({ liverSegmentsMode: !state.liverSegmentsMode })),

  fitView: () =>
    set((state) => ({ viewpoint: { kind: "fit", seq: (state.viewpoint?.seq ?? 0) + 1 } })),

  orientView: (view) =>
    set((state) => ({
      viewpoint: { kind: "orient", view, seq: (state.viewpoint?.seq ?? 0) + 1 },
    })),

  scanView: () =>
    set((state) => ({ viewpoint: { kind: "scan", seq: (state.viewpoint?.seq ?? 0) + 1 } })),

  dollyView: (factor) =>
    set((state) => ({
      viewpoint: { kind: "dolly", factor, seq: (state.viewpoint?.seq ?? 0) + 1 },
    })),

  clearPathway: () => set({ pathway: null }),

  showAllSystems: () =>
    set({
      hiddenSystems: [],
      isolatedOrganIds: null,
      hiddenOrganIds: [],
      systemOpacity: {},
      xrayFocus: null,
      xrayOrganIds: null,
      xrayRevealed: [],
    }),

  studyRegion: (organId) =>
    set((state) => {
      const members = regionMembers(state.organs, organId);
      return {
        ...applySceneCommand(state, { action: "focus_organ", organ_id: organId }),
        isolatedOrganIds: members,
      };
    }),

  studyGroup: (node) => set((state) => isolateGroupIn(state, node) ?? state),

  clearIsolation: () =>
    set((state) => ({
      isolatedOrganIds: null,
      hiddenOrganIds: [],
      supplyRequest: null,
      supplyResult: null,
      explode: state.disassembledGroup ? 0 : state.explode,
      liverSegmentsMode: state.disassembledGroup
        ? state.disassembledGroup.prevLiverSegmentsMode
        : state.liverSegmentsMode,
      disassembledGroup: null,
    })),

  requestSupply: (kind) => set((state) => supplyRequestIn(state, kind)),

  resolveSupply: (organIds) =>
    set((state) => {
      const kind = state.supplyRequest?.kind;
      if (!kind || state.isolatedOrganIds === null) {
        return { supplyRequest: null };
      }
      const merged = new Set(state.isolatedOrganIds);
      for (const id of organIds) merged.add(id);
      return {
        isolatedOrganIds: Array.from(merged),
        supplyRequest: null,
        supplyResult: { kind, added: merged.size - state.isolatedOrganIds.length },
      };
    }),

  cancelSupply: () => set({ supplyRequest: null }),

  dropFromIsolation: (organId) =>
    set((state) => {
      if (state.isolatedOrganIds === null) return state;
      const remaining = state.isolatedOrganIds.filter((id) => id !== organId);
      return { isolatedOrganIds: remaining.length === 0 ? null : remaining };
    }),

  studyOrgan: (organId, additive = false) =>
    set((state) => {
      const current = state.isolatedOrganIds ?? [];
      const updated = additive
        ? current.includes(organId)
          ? current.filter((id) => id !== organId)
          : [...current, organId]
        : [organId];

      if (updated.length === 0) {
        return { ...state, isolatedOrganIds: null };
      }

      return {
        ...applySceneCommand(state, { action: "focus_organ", organ_id: organId }),
        isolatedOrganIds: updated,
      };
    }),

  resetView: () =>
    set((state) => ({
      ...applySceneCommand(state, { action: "reset_view" }),
      systemOpacity: {},
      xrayFocus: null,
      xrayOrganIds: null,
      xrayRevealed: [],
      disassembledGroup: null,
      liverSegmentsMode: false,
      bodyTone: "solid",
    })),
}));
