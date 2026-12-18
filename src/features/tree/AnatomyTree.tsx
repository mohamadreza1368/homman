import { useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronRight, Eye, EyeOff, RotateCcw, Sparkles } from "lucide-react";

import { SYSTEM_COLOURS, SYSTEM_LABELS } from "@/features/viewer/palette";
import type { AnatomicalSystem, ManifestOrgan } from "@/lib/schemas";
import { useInterfaceLanguage } from "@/stores/interfaceLanguage";
import { useNavigationStore } from "@/stores/navigationStore";
import { GLASS_OPACITY, organLabel, useSceneStore } from "@/stores/sceneStore";

import { NestedTreeFolder } from "./NestedTreeFolder";
import { OrganTreeItem } from "./OrganTreeItem";
import {
  ANATOMICAL_REGIONS,
  ORDERED_REGIONS,
  getOrganRegion,
  type AnatomicalRegionId,
} from "./regionalMapping";
import { StructureSearch } from "./StructureSearch";
import { PERSIAN_SYSTEM_NAMES, systemIsOpen } from "./treeConstants";
import { buildHierarchyTree } from "./treeHierarchyBuilder";

export { systemIsOpen };

const PERSIAN_SUBFOLDER_LABELS: Record<string, string> = {
  "appendicular skeleton": "اسکلت ضمیمه‌ای (اندام‌ها)",
  "axial skeleton": "اسکلت محوری",
  "bones of lower limb": "استخوان‌های اندام تحتانی",
  "bones of upper limb": "استخوان‌های اندام فوقانی",
  cranium: "جمجمه",
  "extracranial bones of head": "استخوان‌های خارج‌جمجمه‌ای سر",
  "skeletal system": "دستگاه اسکلتی",
  "thoracic skeleton": "قفسه سینه",
  "vertebral column": "ستون فقرات",
  "joints of lower limb": "مفاصل اندام تحتانی",
  "joints of upper limb": "مفاصل اندام فوقانی",
  "joints of vertebral column": "مفاصل ستون فقرات",
  "joints of thorax": "مفاصل قفسه سینه",
  "joints of head": "مفاصل سر و جمجمه",
  "muscles of lower limb": "عضلات اندام تحتانی",
  "muscles of upper limb": "عضلات اندام فوقانی",
  "muscles of head": "عضلات سر و صورت",
  "muscles of neck": "عضلات گردن",
  "muscles of back": "عضلات پشت",
  "muscles of thorax": "عضلات قفسه سینه",
  "muscles of abdomen": "عضلات شکم",
  "muscles of pelvis": "عضلات لگن",
  heart: "قلب",
  arteries: "شریان‌ها",
  veins: "وریدها",
  "central nervous system": "دستگاه عصبی مرکزی",
  "peripheral nervous system": "دستگاه عصبی محیطی",
  brain: "مغز",
  "spinal cord": "نخاع",
  "cranial nerves": "اعصاب جمجمه‌ای",
  "spinal nerves": "اعصاب نخاعی",
  "upper respiratory tract": "مجاری تنفسی فوقانی",
  "lower respiratory tract": "مجاری تنفسی تحتانی",
  lungs: "ریه‌ها",
  "alimentary canal": "لوله گوارش",
  "digestive glands": "غدد گوارشی",
  "urinary system": "دستگاه ادراری",
  "endocrine glands": "غدد درون‌ریز",
  "lymphatic trunks and ducts": "تنه و مجاری لنفاوی",
  "lymph nodes": "گره‌های لنفاوی",
};

function localizeFolderLabel(label: string, fa: boolean): string {
  if (!fa) return label;
  return PERSIAN_SUBFOLDER_LABELS[label.trim().toLowerCase()] ?? label;
}

const SYSTEM_DISPLAY_ORDER: readonly AnatomicalSystem[] = [
  "skeletal",
  "articular",
  "muscular",
  "cardiovascular",
  "nervous",
  "respiratory",
  "digestive",
  "renal",
  "reproductive",
  "endocrine",
  "lymphatic",
  "integumentary",
  "regional",
];

/**
 * Progressive-disclosure floating Systems & Layers selector modeled after Easy Anat's
 * 2-tier pill hierarchy ("1 · SYSTEM" -> "2 · SUB-CATEGORY" + collapsible "LAYERS ›"),
 * styled strictly in HOOMAAN's dark slate and teal/cyan palette.
 */
export function AnatomyTree() {
  const fa = useInterfaceLanguage((state) => state.language === "fa");
  const organMap = useSceneStore((state) => state.organs);
  const manifest = useSceneStore((state) => state.manifest);
  const hiddenSystems = useSceneStore((state) => state.hiddenSystems);
  const hiddenOrganIds = useSceneStore((state) => state.hiddenOrganIds);
  const toggleSystem = useSceneStore((state) => state.toggleSystem);
  const soloSystem = useSceneStore((state) => state.soloSystem);
  const xraySystem = useSceneStore((state) => state.xraySystem);
  const xrayFocus = useSceneStore((state) => state.xrayFocus);
  const xrayOrganIds = useSceneStore((state) => state.xrayOrganIds);
  const fitView = useSceneStore((state) => state.fitView);
  const showAllSystems = useSceneStore((state) => state.showAllSystems);
  const glassBody = useSceneStore((state) => state.glassBody);
  const unhideAll = useSceneStore((state) => state.unhideAll);
  const systemOpacity = useSceneStore((state) => state.systemOpacity);
  const cycleSystemOpacity = useSceneStore((state) => state.cycleSystemOpacity);

  const focusedSystem = useNavigationStore((s) => s.focusedSystem);
  const setFocusedSystem = useNavigationStore((s) => s.setFocusedSystem);

  const [browseAxis, setBrowseAxis] = useState<"systemic" | "regional">("systemic");
  const [focusedRegion, setFocusedRegion] = useState<AnatomicalRegionId>("thorax");
  const [activeSubfolderKey, setActiveSubfolderKey] = useState<string | null>(null);
  const [showAllPartsList, setShowAllPartsList] = useState(false);
  const [layersDrawerOpen, setLayersDrawerOpen] = useState(false);

  const groupedSystems = useMemo(() => {
    const buckets = new Map<AnatomicalSystem, ManifestOrgan[]>();
    for (const organ of Object.values(organMap)) {
      const list = buckets.get(organ.system) ?? [];
      list.push(organ);
      buckets.set(organ.system, list);
    }
    for (const list of buckets.values()) {
      list.sort((a, b) => organLabel(a).localeCompare(organLabel(b)));
    }
    return SYSTEM_DISPLAY_ORDER.filter((sys) => buckets.has(sys)).map(
      (sys) => [sys, buckets.get(sys) ?? []] as const,
    );
  }, [organMap]);

  const groupedRegions = useMemo(() => {
    const buckets = new Map<AnatomicalRegionId, ManifestOrgan[]>();
    for (const reg of ORDERED_REGIONS) {
      buckets.set(reg, []);
    }
    for (const organ of Object.values(organMap)) {
      const regId = getOrganRegion(organ);
      buckets.get(regId)?.push(organ);
    }
    for (const list of buckets.values()) {
      list.sort((a, b) => organLabel(a).localeCompare(organLabel(b)));
    }
    return ORDERED_REGIONS.map((reg) => [reg, buckets.get(reg) ?? []] as const);
  }, [organMap]);

  useEffect(() => {
    if (groupedSystems.length === 0) return;
    const exists = groupedSystems.some(([sys]) => sys === focusedSystem);
    if (!exists) {
      setFocusedSystem(groupedSystems[0]![0]);
    }
  }, [groupedSystems, focusedSystem, setFocusedSystem]);

  const activeSystemOrgans = useMemo(() => {
    if (browseAxis === "regional") {
      return groupedRegions.find(([r]) => r === focusedRegion)?.[1] ?? [];
    }
    return groupedSystems.find(([s]) => s === focusedSystem)?.[1] ?? [];
  }, [browseAxis, groupedRegions, focusedRegion, groupedSystems, focusedSystem]);

  const activeHierarchy = useMemo(
    () => buildHierarchyTree(activeSystemOrgans),
    [activeSystemOrgans],
  );

  const selectedSubfolder = useMemo(
    () => activeHierarchy.subfolders.find((f) => f.key === activeSubfolderKey) ?? null,
    [activeHierarchy, activeSubfolderKey],
  );

  const isSoloSystem =
    browseAxis === "systemic" &&
    groupedSystems.length > 1 &&
    !hiddenSystems.includes(focusedSystem) &&
    groupedSystems.every(([sys]) => sys === focusedSystem || hiddenSystems.includes(sys));

  const isXrayActive =
    browseAxis === "systemic" &&
    (xrayFocus === focusedSystem || (xrayOrganIds !== null && xrayOrganIds.length > 0));

  const isGlass =
    (manifest?.systems.length ?? 0) > 0 &&
    (manifest?.systems ?? []).every((entry) => systemOpacity[entry.system] === GLASS_OPACITY);

  const handleSelectSystemPill = (sys: AnatomicalSystem) => {
    setFocusedSystem(sys);
    setActiveSubfolderKey(null);
    setShowAllPartsList(false);
    if (hiddenSystems.includes(sys)) {
      toggleSystem(sys);
    }
  };

  const handleSelectRegionPill = (reg: AnatomicalRegionId) => {
    setFocusedRegion(reg);
    setActiveSubfolderKey(null);
    setShowAllPartsList(false);
  };

  const handleSoloRegion = (organsInRegion: ManifestOrgan[]) => {
    const ids = organsInRegion.map((o) => o.organ_id);
    if (ids.length > 0) {
      useSceneStore.setState({ isolatedOrganIds: ids });
    }
  };

  const activeTier2Title =
    browseAxis === "systemic"
      ? fa
        ? (PERSIAN_SYSTEM_NAMES[focusedSystem] ?? focusedSystem)
        : (SYSTEM_LABELS[focusedSystem] ?? focusedSystem)
      : fa
        ? ANATOMICAL_REGIONS[focusedRegion].nameFa
        : ANATOMICAL_REGIONS[focusedRegion].nameEn;

  return (
    <div className="flex max-h-full min-h-0 flex-col">
      <StructureSearch />

      <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto px-3 pb-3">
        {/* Tier 1: 1 · SYSTEM (or REGION) Pill Grid */}
        <section>
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              {browseAxis === "systemic"
                ? fa
                  ? "۱ · دستگاه‌ها"
                  : "1 · SYSTEM"
                : fa
                  ? "۱ · نواحی بدن"
                  : "1 · REGION"}
            </span>

            <div className="flex items-center rounded-full border border-slate-800 bg-slate-900/90 p-0.5 text-[9.5px]">
              <button
                type="button"
                onClick={() => {
                  setBrowseAxis("systemic");
                  setActiveSubfolderKey(null);
                  setShowAllPartsList(false);
                }}
                className={`rounded-full px-2 py-0.5 font-medium transition ${
                  browseAxis === "systemic"
                    ? "bg-teal-500/20 text-teal-200"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                {fa ? "دستگاهی" : "Systems"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setBrowseAxis("regional");
                  setActiveSubfolderKey(null);
                  setShowAllPartsList(false);
                }}
                className={`rounded-full px-2 py-0.5 font-medium transition ${
                  browseAxis === "regional"
                    ? "bg-teal-500/20 text-teal-200"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                {fa ? "ناحیه‌ای" : "Regions"}
              </button>
            </div>
          </div>

          {browseAxis === "systemic" ? (
            <div className="flex flex-wrap gap-1.5">
              {groupedSystems.map(([sys]) => {
                const isFocused = sys === focusedSystem;
                const isVisible = !hiddenSystems.includes(sys);
                return (
                  <button
                    key={sys}
                    type="button"
                    onClick={() => handleSelectSystemPill(sys)}
                    aria-pressed={isFocused}
                    className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition ${
                      isFocused
                        ? "border-teal-300 bg-teal-400 text-slate-950 shadow-sm shadow-teal-500/20"
                        : isVisible
                          ? "border-teal-500/35 bg-slate-900/90 text-slate-100 hover:border-teal-400/60"
                          : "border-slate-800 bg-slate-900/55 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                    }`}
                  >
                    {!isFocused && (
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full ${isVisible ? "opacity-100" : "opacity-35"}`}
                        style={{ backgroundColor: SYSTEM_COLOURS[sys] }}
                      />
                    )}
                    <span className="capitalize">
                      {fa ? (PERSIAN_SYSTEM_NAMES[sys] ?? sys) : (SYSTEM_LABELS[sys] ?? sys)}
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`h-3 w-3 transition-transform ${
                        isFocused ? "rotate-180 text-slate-900" : "text-slate-500"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {groupedRegions.map(([regId]) => {
                const meta = ANATOMICAL_REGIONS[regId];
                const isFocused = regId === focusedRegion;
                return (
                  <button
                    key={regId}
                    type="button"
                    onClick={() => handleSelectRegionPill(regId)}
                    aria-pressed={isFocused}
                    className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition ${
                      isFocused
                        ? "border-teal-300 bg-teal-400 text-slate-950 shadow-sm"
                        : "border-slate-800 bg-slate-900/75 text-slate-300 hover:border-teal-500/40 hover:text-white"
                    }`}
                  >
                    <span>{fa ? meta.nameFa : meta.nameEn}</span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Tier 2: 2 · ACTIVE SYSTEM / SUB-CATEGORIES (Progressive Disclosure) */}
        {activeSystemOrgans.length > 0 && (
          <section className="border-s-2 border-teal-500/40 ps-2.5">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-teal-300">
                {fa ? `۲ · ${activeTier2Title}` : `2 · ${activeTier2Title.toUpperCase()}`}
              </span>
              <span className="text-[10px] tabular-nums text-slate-500">
                {activeSystemOrgans.length}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {browseAxis === "systemic" ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      soloSystem(focusedSystem);
                      fitView();
                    }}
                    aria-pressed={isSoloSystem}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                      isSoloSystem
                        ? "border-teal-400/60 bg-teal-500/20 text-teal-200"
                        : "border-slate-700/80 bg-slate-900/85 text-slate-200 hover:border-teal-500/50"
                    }`}
                  >
                    {fa ? "نمای تکی (Overview)" : "Overview (Solo)"}
                  </button>

                  <button
                    type="button"
                    onClick={() => xraySystem(focusedSystem)}
                    aria-pressed={isXrayActive}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                      isXrayActive
                        ? "border-cyan-400 bg-cyan-500/20 text-cyan-100 shadow-sm"
                        : "border-slate-700/80 bg-slate-900/85 text-slate-300 hover:border-cyan-400/50 hover:text-cyan-200"
                    }`}
                  >
                    {fa ? "شفاف‌سازی اطراف" : "X-ray context"}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSoloRegion(activeSystemOrgans)}
                  className="rounded-full border border-teal-500/40 bg-teal-500/15 px-2.5 py-1 text-[11px] font-medium text-teal-200 transition hover:border-teal-400"
                >
                  {fa ? "تمرکز روی این ناحیه" : "Isolate region"}
                </button>
              )}

              {activeHierarchy.subfolders.map((folder) => {
                const isSubOpen = activeSubfolderKey === folder.key;
                return (
                  <button
                    key={folder.key}
                    type="button"
                    onClick={() => {
                      setShowAllPartsList(false);
                      setActiveSubfolderKey(isSubOpen ? null : folder.key);
                    }}
                    aria-expanded={isSubOpen}
                    className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                      isSubOpen
                        ? "border-cyan-400/60 bg-cyan-500/15 text-cyan-200"
                        : "border-slate-800 bg-slate-900/75 text-slate-300 hover:border-slate-700 hover:text-white"
                    }`}
                  >
                    <span className="max-w-40 truncate">
                      {localizeFolderLabel(folder.label, fa)}
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`h-3 w-3 transition-transform ${isSubOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                );
              })}

              {(activeHierarchy.subfolders.length === 0 ||
                activeHierarchy.leafOrgans.length > 0) && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveSubfolderKey(null);
                    setShowAllPartsList((prev) => !prev);
                  }}
                  aria-expanded={showAllPartsList}
                  className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                    showAllPartsList
                      ? "border-cyan-400/60 bg-cyan-500/15 text-cyan-200"
                      : "border-slate-800 bg-slate-900/75 text-slate-300 hover:border-slate-700 hover:text-white"
                  }`}
                >
                  <span>{fa ? "فهرست اجزا" : "Structures"}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-3 w-3 transition-transform ${
                      showAllPartsList ? "rotate-180" : ""
                    }`}
                  />
                </button>
              )}
            </div>

            {/* Unfolded Structure List for Selected Sub-Category Only */}
            {selectedSubfolder && (
              <div className="mt-2 max-h-52 overflow-y-auto rounded-xl border border-slate-800/90 bg-slate-950/75 p-1.5">
                {selectedSubfolder.subfolders.map((sub) => (
                  <NestedTreeFolder key={sub.key} folder={sub} />
                ))}
                {selectedSubfolder.leafOrgans.length > 0 && (
                  <ul className="space-y-0.5">
                    {selectedSubfolder.leafOrgans.map((organ) => (
                      <OrganTreeItem key={organ.organ_id} organ={organ} />
                    ))}
                  </ul>
                )}
              </div>
            )}

            {showAllPartsList && (
              <div className="mt-2 max-h-52 overflow-y-auto rounded-xl border border-slate-800/90 bg-slate-950/75 p-1.5">
                <ul className="space-y-0.5">
                  {(activeHierarchy.leafOrgans.length > 0
                    ? activeHierarchy.leafOrgans
                    : activeSystemOrgans
                  ).map((organ) => (
                    <OrganTreeItem key={organ.organ_id} organ={organ} />
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}
      </div>

      {/* Collapsible Bottom "LAYERS ›" Accordion (Easy Anat signature pattern) */}
      <div className="shrink-0 border-t border-slate-800/80">
        <button
          type="button"
          onClick={() => setLayersDrawerOpen((prev) => !prev)}
          aria-expanded={layersDrawerOpen}
          className="flex w-full items-center justify-between px-3.5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-300 transition hover:bg-slate-900/70 hover:text-teal-200"
        >
          <span>{fa ? "لایه‌ها و شفافیت" : "LAYERS"}</span>
          <div className="flex items-center gap-1.5">
            {hiddenOrganIds.length > 0 && (
              <span className="rounded-full bg-amber-500/20 px-1.5 py-0.2 text-[9.5px] normal-case tracking-normal text-amber-300">
                {fa ? `${hiddenOrganIds.length} پنهان` : `${hiddenOrganIds.length} hidden`}
              </span>
            )}
            <ChevronRight
              aria-hidden="true"
              className={`h-3.5 w-3.5 text-slate-500 transition-transform ${
                layersDrawerOpen ? "rotate-90 text-teal-300" : fa ? "rotate-180" : ""
              }`}
            />
          </div>
        </button>

        {layersDrawerOpen && (
          <div className="max-h-56 space-y-1.5 overflow-y-auto border-t border-slate-800/70 bg-slate-950/80 px-3 py-2.5">
            <div className="mb-2 flex items-center gap-1.5">
              <button
                type="button"
                onClick={showAllSystems}
                className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-700/80 bg-slate-900 px-2 py-1 text-[10.5px] font-medium text-slate-200 transition hover:border-teal-500/50 hover:text-teal-200"
              >
                <Eye className="h-3 w-3" />
                <span>{fa ? "نمایش همه" : "Show all"}</span>
              </button>

              <button
                type="button"
                onClick={glassBody}
                aria-pressed={isGlass}
                className={`flex flex-1 items-center justify-center gap-1 rounded-lg border px-2 py-1 text-[10.5px] font-medium transition ${
                  isGlass
                    ? "border-teal-400/60 bg-teal-500/20 text-teal-200"
                    : "border-slate-700/80 bg-slate-900 text-slate-200 hover:border-teal-500/50"
                }`}
              >
                <Sparkles className="h-3 w-3" />
                <span>{fa ? "بدن شیشه‌ای" : "Glass body"}</span>
              </button>
            </div>

            {hiddenOrganIds.length > 0 && (
              <button
                type="button"
                onClick={unhideAll}
                className="mb-1.5 flex w-full items-center justify-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-[10.5px] font-medium text-amber-200 transition hover:bg-amber-500/20"
              >
                <RotateCcw className="h-3 w-3" />
                <span>
                  {fa
                    ? `بازگردانی ${hiddenOrganIds.length} ساختار پنهان`
                    : `Restore ${hiddenOrganIds.length} hidden`}
                </span>
              </button>
            )}

            {groupedSystems.map(([sys, list]) => {
              const isVisible = !hiddenSystems.includes(sys);
              const opacity = systemOpacity[sys];
              return (
                <div
                  key={sys}
                  className="flex items-center justify-between gap-1.5 rounded-lg px-1.5 py-1 text-xs hover:bg-slate-900/90"
                >
                  <button
                    type="button"
                    onClick={() => toggleSystem(sys)}
                    aria-pressed={isVisible}
                    className="flex min-w-0 flex-1 items-center gap-2 text-start"
                  >
                    {isVisible ? (
                      <Eye className="h-3.5 w-3.5 shrink-0 text-teal-400" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5 shrink-0 text-slate-600" />
                    )}
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: SYSTEM_COLOURS[sys] }}
                    />
                    <span
                      className={`truncate capitalize ${
                        isVisible ? "text-slate-200" : "text-slate-500"
                      }`}
                    >
                      {fa ? (PERSIAN_SYSTEM_NAMES[sys] ?? sys) : (SYSTEM_LABELS[sys] ?? sys)}
                    </span>
                  </button>

                  <span className="text-[10px] tabular-nums text-slate-600">{list.length}</span>

                  <button
                    type="button"
                    disabled={!isVisible}
                    onClick={() => cycleSystemOpacity(sys)}
                    title={
                      opacity === undefined
                        ? fa
                          ? "تبدیل به نیمه‌شفاف"
                          : "Make translucent"
                        : `${Math.round(opacity * 100)}%`
                    }
                    className={`rounded-md border px-1.5 py-0.5 text-[10px] leading-none transition disabled:opacity-30 ${
                      opacity !== undefined
                        ? "border-teal-500/60 bg-teal-500/20 text-teal-200"
                        : "border-slate-800 text-slate-400 hover:border-teal-500/50 hover:text-teal-200"
                    }`}
                  >
                    ◐
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
