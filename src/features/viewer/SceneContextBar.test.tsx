import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useInterfaceLanguage } from "@/stores/interfaceLanguage";
import { useNavigationStore } from "@/stores/navigationStore";
import { useSceneStore } from "@/stores/sceneStore";
import { SceneContextBar } from "./SceneContextBar";
import { SceneToolsPopover } from "./SceneToolsPopover";
import { SliceViewOverlay } from "./SliceViewOverlay";

afterEach(cleanup);

describe("Easy Anat-inspired progressive disclosure HUD components", () => {
  beforeEach(() => {
    useInterfaceLanguage.setState({ language: "fa" });
    useNavigationStore.setState({
      leftPanelTab: "atlas",
      focusedSystem: "skeletal",
      colourLegendOpen: false,
    });
    useSceneStore.setState({
      manifest: {
        version: 1,
        gender_model: "male",
        attribution: "Z-Anatomy",
        license: "CC-BY-SA-4.0",
        systems: [
          { system: "skeletal", organ_count: 10, load_on_start: true },
          { system: "muscular", organ_count: 10, load_on_start: false },
          { system: "cardiovascular", organ_count: 10, load_on_start: false },
        ],
        organs: [],
      },
      hiddenSystems: ["muscular", "cardiovascular"],
      systemOpacity: {},
      isolatedOrganIds: null,
      crossSection: null,
      genderModel: "male",
    });
  });

  it("SceneContextBar displays active scene and toggles additive layer pills", () => {
    const toggleSpy = vi.fn();
    useSceneStore.setState({ toggleSystem: toggleSpy });

    render(<SceneContextBar />);
    expect(screen.getByLabelText("نوار لایه‌های صحنه")).toBeTruthy();

    // Muscles is currently hidden -> clicking its additive pill adds "muscular"
    fireEvent.click(screen.getByRole("button", { name: /عضلات/i }));
    expect(toggleSpy).toHaveBeenCalledWith("muscular");
  });

  it("SliceViewOverlay renders plane switcher and level slider only when crossSection is active", () => {
    const { rerender } = render(<SliceViewOverlay />);
    expect(screen.queryByLabelText("صفحه برش مقطعی")).toBeNull();

    const cmdSpy = vi.fn();
    useSceneStore.setState({
      crossSection: { plane: "axial", position: 0 },
      applyCommand: cmdSpy,
    });
    rerender(<SliceViewOverlay />);

    expect(screen.getByLabelText("صفحه برش مقطعی")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /تاجی/i }));
    expect(cmdSpy).toHaveBeenCalledWith({
      action: "set_cross_section",
      plane: "coronal",
      position: 0,
    });
  });

  it("SceneToolsPopover starts collapsed as a single circular button and opens on click", () => {
    render(<SceneToolsPopover />);
    const trigger = screen.getByRole("button", { name: "ابزارهای صحنه" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByLabelText("ابزارهای صحنه و تشریح")).toBeNull();

    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByLabelText("ابزارهای صحنه و تشریح")).toBeTruthy();
  });
});
