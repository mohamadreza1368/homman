import { beforeEach, describe, expect, it } from "vitest";
import { useSceneStore } from "./sceneStore";

describe("sceneStore core commands and clinical overlays", () => {
  beforeEach(() => {
    useSceneStore.setState({
      pathologyOverlays: {},
      isolatedOrganIds: null,
      conductionSystemVisible: false,
      ecgLeadsVisible: false,
      organs: {
        left_ventricle: {
          organ_id: "left_ventricle",
          ta2_latin: "Ventriculus sinister",
          name_en: "Left ventricle",
          system: "cardiovascular",
          mesh_file: "cardiovascular_male.glb",
          node: "left_ventricle",
          path: ["Cardiovascular", "Heart", "Left ventricle"],
        },
        gallbladder: {
          organ_id: "gallbladder",
          ta2_latin: "Vesica biliaris",
          name_en: "Gallbladder",
          system: "digestive",
          mesh_file: "digestive_male.glb",
          node: "gallbladder",
          path: ["Digestive", "Gallbladder"],
        },
        bile_duct: {
          organ_id: "bile_duct",
          ta2_latin: "Ductus choledochus",
          name_en: "Bile duct",
          system: "digestive",
          mesh_file: "digestive_male.glb",
          node: "bile_duct",
          path: ["Digestive", "Bile duct"],
        },
        liver: {
          organ_id: "liver",
          ta2_latin: "Hepar",
          name_en: "Liver",
          system: "digestive",
          mesh_file: "digestive_male.glb",
          node: "liver",
          path: ["Digestive", "Liver"],
        },
      },
    });
  });

  it("applies and clears 3D pathology overlays via SceneCommand", () => {
    const { applyCommand } = useSceneStore.getState();

    applyCommand({
      action: "apply_pathology_overlay",
      organ_id: "left_ventricle",
      pathology: "ischemia",
      severity: 0.9,
    });

    expect(useSceneStore.getState().pathologyOverlays["left_ventricle"]).toEqual({
      pathology: "ischemia",
      severity: 0.9,
    });

    applyCommand({ action: "clear_pathology_overlays" });
    expect(useSceneStore.getState().pathologyOverlays).toEqual({});
  });

  it("isolates structures and toggles cardiac conduction & ECG leads", () => {
    const store = useSceneStore.getState();

    store.applyCommand({
      action: "isolate_structures",
      organ_ids: ["gallbladder", "bile_duct"],
    });
    expect(useSceneStore.getState().isolatedOrganIds).toEqual(["gallbladder", "bile_duct"]);

    store.toggleConductionSystem();
    store.toggleEcgLeads();
    expect(useSceneStore.getState().conductionSystemVisible).toBe(true);
    expect(useSceneStore.getState().ecgLeadsVisible).toBe(true);
  });

  it("isolates a surgical space and focuses its primary organ", () => {
    useSceneStore.getState().isolateSurgicalSpace("calots_triangle");
    const state = useSceneStore.getState();
    expect(state.isolatedOrganIds).not.toBeNull();
    expect(state.isolatedOrganIds?.length).toBeGreaterThan(0);
    expect(state.isolatedOrganIds).toContain("gallbladder");
  });

  it("toggles X-ray context deterministically without revealing all systems on repeated clicks", () => {
    useSceneStore.setState({
      manifest: {
        version: 1,
        gender_model: "male",
        attribution: "Z-Anatomy",
        license: "CC-BY-SA-4.0",
        systems: [
          { system: "skeletal", organ_count: 10, load_on_start: true },
          { system: "muscular", organ_count: 10, load_on_start: false },
          { system: "digestive", organ_count: 10, load_on_start: false },
          { system: "cardiovascular", organ_count: 10, load_on_start: false },
        ],
        organs: [],
      },
      hiddenSystems: ["muscular", "cardiovascular"],
      systemOpacity: {},
      selectedOrganIds: [],
      xrayFocus: null,
      xrayOrganIds: null,
      xrayRevealed: [],
    });

    const store = useSceneStore.getState();
    // Toggle ON -> digestive solid, skeletal ghosted; hiddenSystems stay hidden
    store.xraySystem("digestive");
    let s = useSceneStore.getState();
    expect(s.xrayFocus).toBe("digestive");
    expect(s.systemOpacity.digestive).toBeUndefined();
    expect(s.systemOpacity.skeletal).toBeLessThan(0.5);
    expect(s.hiddenSystems).toEqual(["cardiovascular", "muscular"]);

    // Toggle OFF -> restores opacity cleanly, still never reveals hidden systems
    store.xraySystem("digestive");
    s = useSceneStore.getState();
    expect(s.xrayFocus).toBeNull();
    expect(s.systemOpacity).toEqual({});
    expect(s.hiddenSystems).toEqual(["cardiovascular", "muscular"]);

    // Repeated soloSystem clicks never dump hiddenSystems: []
    store.soloSystem("skeletal");
    store.soloSystem("skeletal");
    expect(useSceneStore.getState().hiddenSystems).toEqual([
      "cardiovascular",
      "digestive",
      "muscular",
    ]);
  });

  it("ghosts multi-system groups synchronously via cycleGroupOpacity", () => {
    useSceneStore.setState({ systemOpacity: {} });
    useSceneStore.getState().cycleGroupOpacity(["respiratory", "digestive", "renal"]);
    const op = useSceneStore.getState().systemOpacity;
    expect(op.respiratory).toBe(op.digestive);
    expect(op.digestive).toBe(op.renal);
    expect(op.respiratory).toBeLessThan(0.5);
  });
});
