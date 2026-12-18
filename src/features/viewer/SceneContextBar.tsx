import { Search, X } from "lucide-react";

import type { AnatomicalSystem } from "@/lib/schemas";
import { PERSIAN_SYSTEM_NAMES } from "@/features/tree/treeConstants";
import { useInterfaceLanguage } from "@/stores/interfaceLanguage";
import { useNavigationStore } from "@/stores/navigationStore";
import { useSceneStore } from "@/stores/sceneStore";

interface LayerGroupChip {
  id: string;
  systems: readonly AnatomicalSystem[];
  labelFa: string;
  labelEn: string;
  dotColor: string;
}

const ADDITIVE_LAYER_GROUPS: readonly LayerGroupChip[] = [
  {
    id: "bones",
    systems: ["skeletal", "articular"],
    labelFa: "اسکلت",
    labelEn: "Bones",
    dotColor: "#e2d8c3",
  },
  {
    id: "muscles",
    systems: ["muscular"],
    labelFa: "عضلات",
    labelEn: "Muscles",
    dotColor: "#d9534f",
  },
  {
    id: "vessels",
    systems: ["cardiovascular"],
    labelFa: "قلب و عروق",
    labelEn: "Vessels",
    dotColor: "#ef4444",
  },
  {
    id: "nerves",
    systems: ["nervous"],
    labelFa: "اعصاب",
    labelEn: "Nerves",
    dotColor: "#eab308",
  },
  {
    id: "lymph",
    systems: ["lymphatic"],
    labelFa: "لنفاوی",
    labelEn: "Lymphatic",
    dotColor: "#4ade80",
  },
  {
    id: "viscera",
    systems: ["respiratory", "digestive", "renal"],
    labelFa: "احشا",
    labelEn: "Viscera",
    dotColor: "#38bdf8",
  },
];

/**
 * Floating contextual scene bar positioned beneath the top navigation pills.
 * Enables one-click additive toggling and translucency adjustment of major anatomical layers,
 * rapid search invocation, and male/female model switching without opening deep menus.
 */
export function SceneContextBar() {
  const fa = useInterfaceLanguage((s) => s.language === "fa");
  const focusedSystem = useNavigationStore((s) => s.focusedSystem);
  const setLeftPanelTab = useNavigationStore((s) => s.setLeftPanelTab);

  const manifest = useSceneStore((s) => s.manifest);
  const hiddenSystems = useSceneStore((s) => s.hiddenSystems);
  const toggleSystem = useSceneStore((s) => s.toggleSystem);
  const systemOpacity = useSceneStore((s) => s.systemOpacity);
  const cycleGroupOpacity = useSceneStore((s) => s.cycleGroupOpacity);
  const isolatedOrganIds = useSceneStore((s) => s.isolatedOrganIds);
  const clearIsolation = useSceneStore((s) => s.clearIsolation);
  const crossSection = useSceneStore((s) => s.crossSection);
  const genderModel = useSceneStore((s) => s.genderModel);
  const setGenderModel = useSceneStore((s) => s.setGenderModel);

  const availableSystems = new Set((manifest?.systems ?? []).map((s) => s.system));
  const isSliceMode = crossSection !== null;

  const activeSceneLabel =
    isolatedOrganIds && isolatedOrganIds.length > 0
      ? fa
        ? `ایزوله (${isolatedOrganIds.length})`
        : `Isolated (${isolatedOrganIds.length})`
      : fa
        ? (PERSIAN_SYSTEM_NAMES[focusedSystem] ?? focusedSystem)
        : focusedSystem;

  const handleToggleGroup = (group: LayerGroupChip) => {
    const presentSystems = group.systems.filter((sys) => availableSystems.has(sys));
    if (presentSystems.length === 0) return;

    const anyVisible = presentSystems.some((sys) => !hiddenSystems.includes(sys));
    for (const sys of presentSystems) {
      const currentlyHidden = hiddenSystems.includes(sys);
      if (anyVisible && !currentlyHidden) {
        toggleSystem(sys);
      } else if (!anyVisible && currentlyHidden) {
        toggleSystem(sys);
      }
    }
  };

  const handleGhostGroup = (group: LayerGroupChip) => {
    const presentSystems = group.systems.filter((sys) => availableSystems.has(sys));
    if (presentSystems.length > 0) {
      cycleGroupOpacity(presentSystems);
    }
  };

  const handleOpenAddSearch = () => {
    setLeftPanelTab("atlas");
    window.dispatchEvent(new CustomEvent("hoomaan:ensure-tree-open"));
    window.setTimeout(() => {
      window.dispatchEvent(new CustomEvent("hoomaan:focus-search"));
    }, 40);
  };

  return (
    <div
      className={`pointer-events-none absolute inset-x-0 z-20 hidden justify-center px-3 transition-all duration-200 md:flex ${
        isSliceMode ? "top-[6.25rem]" : "top-14"
      }`}
    >
      <div
        dir={fa ? "rtl" : "ltr"}
        aria-label={fa ? "نوار لایه‌های صحنه" : "Scene layers bar"}
        className="pointer-events-auto flex max-w-[min(92vw,920px)] items-center gap-1.5 overflow-x-auto rounded-full border border-slate-700/70 bg-slate-950/85 px-3.5 py-1.5 shadow-2xl backdrop-blur-2xl ring-1 ring-white/5"
      >
        {/* Active Scene Context Label */}
        <div className="flex shrink-0 flex-col border-e border-slate-800 pe-3 leading-tight">
          <span className="text-[8.5px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            {fa ? "صحنه" : "SCENE"}
          </span>
          <span className="max-w-28 truncate text-[11px] font-semibold capitalize text-slate-100">
            {activeSceneLabel}
          </span>
        </div>

        {/* One-Click Additive Layer Pills */}
        <div className="flex items-center gap-1">
          {ADDITIVE_LAYER_GROUPS.map((group) => {
            const presentSystems = group.systems.filter((sys) => availableSystems.has(sys));
            if (presentSystems.length === 0) return null;

            const isVisible = presentSystems.some((sys) => !hiddenSystems.includes(sys));
            const primarySys = presentSystems[0]!;
            const isTranslucent = systemOpacity[primarySys] !== undefined;

            return (
              <div
                key={group.id}
                className={`flex shrink-0 items-center rounded-full border transition ${
                  isVisible
                    ? "border-teal-500/45 bg-teal-500/12 text-teal-100 shadow-sm"
                    : "border-slate-800 bg-slate-900/65 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleToggleGroup(group)}
                  aria-pressed={isVisible}
                  title={
                    isVisible
                      ? fa
                        ? `حذف لایهٔ ${group.labelFa} از صحنه`
                        : `Remove ${group.labelEn} from scene`
                      : fa
                        ? `افزودن لایهٔ ${group.labelFa} به صحنه`
                        : `Add ${group.labelEn} to scene`
                  }
                  className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium"
                >
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full ring-1 ring-black/30"
                    style={{ backgroundColor: group.dotColor }}
                  />
                  {!isVisible && <span className="text-slate-500">+</span>}
                  <span>{fa ? group.labelFa : group.labelEn}</span>
                </button>

                {isVisible && (
                  <button
                    type="button"
                    onClick={() => handleGhostGroup(group)}
                    title={
                      fa
                        ? `تغییر شفافیت ${group.labelFa}`
                        : `Cycle ${group.labelEn} transparency`
                    }
                    className={`me-1 flex h-5 w-5 items-center justify-center rounded-full text-[10px] transition ${
                      isTranslucent
                        ? "bg-teal-400/25 text-teal-200"
                        : "text-slate-400 hover:bg-slate-800 hover:text-teal-300"
                    }`}
                  >
                    ◐
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Right Quick Actions inside Scene Pill */}
        <div className="ms-1 flex shrink-0 items-center gap-1 border-s border-slate-800 ps-2">
          <button
            type="button"
            onClick={handleOpenAddSearch}
            title={fa ? "جستجو و افزودن ساختار به صحنه (/)" : "Find and add a structure (/)"}
            className="flex items-center gap-1 rounded-full border border-teal-500/35 bg-teal-950/50 px-2.5 py-1 text-[11px] font-medium text-teal-200 transition hover:border-teal-400 hover:bg-teal-900/50"
          >
            <Search className="h-3 w-3 text-teal-300" />
            <span>{fa ? "افزودن" : "Add"}</span>
          </button>

          <button
            type="button"
            onClick={() => setGenderModel(genderModel === "male" ? "female" : "male")}
            title={
              fa
                ? `تغییر مدل کالبد (${genderModel === "male" ? "فعلی: مرد" : "فعلی: زن"})`
                : `Switch anatomical model (current: ${genderModel})`
            }
            className="flex items-center gap-1 rounded-full border border-slate-700/80 bg-slate-900/80 px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-200"
          >
            <span aria-hidden="true" className="text-cyan-300">
              {genderModel === "male" ? "♂" : "♀"}
            </span>
            <span>
              {genderModel === "male" ? (fa ? "مرد" : "Male") : fa ? "زن" : "Female"}
            </span>
          </button>

          {isolatedOrganIds && isolatedOrganIds.length > 0 && (
            <button
              type="button"
              onClick={clearIsolation}
              title={fa ? "خروج از نمای ایزوله (Esc)" : "Exit isolated view (Esc)"}
              className="flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-medium text-amber-200 transition hover:border-amber-400 hover:bg-amber-500/25"
            >
              <X className="h-3 w-3" />
              <span>{fa ? "نمایش کل" : "Exit"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
