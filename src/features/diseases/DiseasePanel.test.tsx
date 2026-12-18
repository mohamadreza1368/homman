import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useInterfaceLanguage } from "@/stores/interfaceLanguage";
import { useSceneStore } from "@/stores/sceneStore";
import { DiseasePanel } from "./DiseasePanel";

vi.mock("./MondoSearch", () => ({ MondoSearch: () => null }));
vi.mock("./OntologySites", () => ({ OntologySites: () => null }));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("disease library", () => {
  it("filters in Persian and reveals the mapped structure", () => {
    useInterfaceLanguage.setState({ language: "fa" });
    const apply = vi.fn();
    useSceneStore.setState({
      genderModel: "female",
      pathologyOverlays: {},
      organs: { gallbladder: { organ_id: "gallbladder", system: "digestive" } } as never,
      applyCommand: apply,
    });
    render(<DiseasePanel />);
    fireEvent.change(screen.getByRole("searchbox", { name: "جست‌وجوی بیماری" }), {
      target: { value: "صفرا" },
    });
    expect(screen.getByText("سنگ کیسهٔ صفرا")).toBeTruthy();
    expect(screen.queryByText("آسم")).toBeNull();
    fireEvent.click(screen.getAllByRole("button", { name: /نمایش کیسه.*صفرا در مدل/ })[0]!);
    expect(apply).toHaveBeenCalledWith({
      action: "set_layer_visibility",
      system: "digestive",
      visible: true,
    });
    expect(apply).toHaveBeenCalledWith({ action: "focus_organ", organ_id: "gallbladder" });
  });

  it("simulates pathology overlay, rhythm, and symptoms on 3D organs", () => {
    useInterfaceLanguage.setState({ language: "fa" });
    const apply = vi.fn();
    useSceneStore.setState({
      genderModel: "male",
      pathologyOverlays: {},
      organs: {
        pulmonary_trunk: { organ_id: "pulmonary_trunk", system: "cardiovascular" },
        femoral_vein_l: { organ_id: "femoral_vein_l", system: "cardiovascular" },
      } as never,
      applyCommand: apply,
    });
    render(<DiseasePanel />);
    fireEvent.change(screen.getByRole("searchbox", { name: "جست‌وجوی بیماری" }), {
      target: { value: "آمبولی ریه" },
    });
    expect(screen.getByText("آمبولی ریه و ترومبوز ورید عمقی (PE / DVT)")).toBeTruthy();
    expect(screen.getByText("تنگی نفس ناگهانی")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /شبیه‌سازی اثر بیماری روی مدل ۳D/i }));
    expect(apply).toHaveBeenCalledWith({ action: "clear_pathology_overlays" });
    expect(apply).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "apply_pathology_overlay",
        organ_id: "pulmonary_trunk",
        pathology: "stenosis",
        severity: 0.96,
        scale_multiplier: 1.2,
        role: "primary",
      }),
    );
    expect(apply).toHaveBeenCalledWith({
      action: "set_heart_rhythm",
      rhythm: "sinus_tachycardia",
    });
    expect(apply).toHaveBeenCalledWith({
      action: "focus_organ",
      organ_id: "pulmonary_trunk",
    });
  });

  it("offers one-click model switch when viewing a male-mapped disease on the female model", () => {
    useInterfaceLanguage.setState({ language: "fa" });
    const setGenderModel = vi.fn();
    useSceneStore.setState({
      genderModel: "female",
      setGenderModel,
      pathologyOverlays: {},
      organs: {},
    });
    render(<DiseasePanel />);
    fireEvent.change(screen.getByRole("searchbox", { name: "جست‌وجوی بیماری" }), {
      target: { value: "سکته قلبی" },
    });
    expect(
      screen.getByText("این بیماری فعلاً روی مدل مرد نگاشت سه‌بعدی کامل دارد."),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "مدل مرد" }));
    expect(setGenderModel).toHaveBeenCalledWith("male");
  });

  it("simulates multi-organ staged cirrhosis cascade (Stage 3 decompensated → Stage 1 steatosis)", () => {
    useInterfaceLanguage.setState({ language: "fa" });
    const apply = vi.fn();
    useSceneStore.setState({
      genderModel: "male",
      pathologyOverlays: { liver: { pathology: "fibrosis", severity: 0.96 } },
      organs: {
        liver: { organ_id: "liver", system: "digestive" },
        posterior_segment_of_liver_i: { organ_id: "posterior_segment_of_liver_i", system: "digestive" },
        hepatic_portal_vein: { organ_id: "hepatic_portal_vein", system: "cardiovascular" },
        spleen: { organ_id: "spleen", system: "lymphatic" },
        oesophagus: { organ_id: "oesophagus", system: "digestive" },
        azygos_vein: { organ_id: "azygos_vein", system: "cardiovascular" },
        stomach: { organ_id: "stomach", system: "digestive" },
        kidney_l: { organ_id: "kidney_l", system: "renal" },
        kidney_r: { organ_id: "kidney_r", system: "renal" },
      } as never,
      applyCommand: apply,
    });
    render(<DiseasePanel />);
    fireEvent.change(screen.getByRole("searchbox", { name: "جست‌وجوی بیماری" }), {
      target: { value: "سیروز کبدی" },
    });
    expect(screen.getByText("سیروز کبدی")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /شبیه‌سازی اثر بیماری روی مدل ۳D/i }));

    // Stage 3 applies distinct per-organ morphology & pathophysiology
    expect(apply).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "apply_pathology_overlay",
        organ_id: "liver",
        pathology: "fibrosis",
        scale_multiplier: 0.84,
        surface_pattern: "nodular",
        role: "primary",
      }),
    );
    expect(apply).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "apply_pathology_overlay",
        organ_id: "spleen",
        pathology: "congestion",
        scale_multiplier: 1.38,
        role: "secondary_hemodynamic",
      }),
    );
    expect(apply).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "apply_pathology_overlay",
        organ_id: "hepatic_portal_vein",
        pathology: "dilation",
        scale_multiplier: 1.3,
        role: "secondary_hemodynamic",
      }),
    );
    expect(apply).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "apply_pathology_overlay",
        organ_id: "kidney_l",
        pathology: "ischemia",
        role: "systemic",
      }),
    );

    // Switching to Stage 1 transitions liver to fatty hepatomegaly (+8%, smooth)
    apply.mockClear();
    fireEvent.click(screen.getByRole("button", { name: "مرحله 1" }));
    expect(apply).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "apply_pathology_overlay",
        organ_id: "liver",
        pathology: "steatosis",
        scale_multiplier: 1.08,
        surface_pattern: "smooth",
      }),
    );
  });
});
