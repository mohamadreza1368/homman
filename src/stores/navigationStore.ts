import { create } from "zustand";
import type { AnatomicalSystem } from "@/lib/schemas";

export type LeftPanelTab = "atlas" | "surgical" | "diseases" | "education" | "study" | "usage";
export type MicroAnatomyScene = "nephron" | "hepatic_lobule" | "alveolus" | "dental";

interface NavigationStoreState {
  leftPanelTab: LeftPanelTab;
  setLeftPanelTab: (tab: LeftPanelTab) => void;
  focusedSystem: AnatomicalSystem;
  setFocusedSystem: (system: AnatomicalSystem) => void;
  diseaseSelectedOnly: boolean;
  setDiseaseSelectedOnly: (only: boolean) => void;
  openDiseasesForSelection: () => void;
  openSurgicalAtlas: () => void;
  microAnatomyScene: MicroAnatomyScene | null;
  setMicroAnatomyScene: (scene: MicroAnatomyScene | null) => void;
  colourLegendOpen: boolean;
  setColourLegendOpen: (open: boolean) => void;
  statusModalOpen: boolean;
  setStatusModalOpen: (open: boolean) => void;
}

/**
 * Global navigation store orchestrating floating panel modes, active anatomical system
 * focus, and contextual switches between the 3D viewport and floating drawers.
 */
export const useNavigationStore = create<NavigationStoreState>((set) => ({
  leftPanelTab: "atlas",
  setLeftPanelTab: (tab) => set({ leftPanelTab: tab }),
  focusedSystem: "skeletal",
  setFocusedSystem: (focusedSystem) => set({ focusedSystem }),
  diseaseSelectedOnly: false,
  setDiseaseSelectedOnly: (diseaseSelectedOnly) => set({ diseaseSelectedOnly }),
  openDiseasesForSelection: () => {
    set({ leftPanelTab: "diseases", diseaseSelectedOnly: true });
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("hoomaan:ensure-tree-open"));
    }
  },
  openSurgicalAtlas: () => {
    set({ leftPanelTab: "surgical" });
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("hoomaan:ensure-tree-open"));
    }
  },
  microAnatomyScene: null,
  setMicroAnatomyScene: (microAnatomyScene) => set({ microAnatomyScene }),
  colourLegendOpen: false,
  setColourLegendOpen: (colourLegendOpen) => set({ colourLegendOpen }),
  statusModalOpen: false,
  setStatusModalOpen: (statusModalOpen) => set({ statusModalOpen }),
}));
