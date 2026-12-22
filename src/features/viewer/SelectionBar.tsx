import { useEffect, useMemo, useState } from "react";
import {
  EyeOff,
  Focus,
  Layers,
  MessageSquare,
  Minimize2,
  RotateCcw,
  Sparkles,
  Stethoscope,
  X,
} from "lucide-react";

import { PERSIAN_SYSTEM_NAMES } from "@/features/tree/treeConstants";
import { useInterfaceLanguage } from "@/stores/interfaceLanguage";
import { useNavigationStore } from "@/stores/navigationStore";
import {
  organLabel,
  organSubtitle,
  resolveConstituentParts,
  useSceneStore,
} from "@/stores/sceneStore";
import { SYSTEM_COLOURS } from "./palette";
import { viewportKey } from "./viewportKeys";

/**
 * Contextual floating structure card displayed only when anatomical structures
 * are actively selected (or when hidden structures can be restored).
 * Mirrors Easy Anat's clean progressive-disclosure structure card while using HOOMAAN's teal/slate palette.
 */
export function SelectionBar() {
  const fa = useInterfaceLanguage((state) => state.language === "fa");
  const selectedIds = useSceneStore((state) => state.selectedOrganIds);
  const hiddenIds = useSceneStore((state) => state.hiddenOrganIds);
  const catalog = useSceneStore((state) => state.organs);
  const genderModel = useSceneStore((state) => state.genderModel);
  const isolateCurrent = useSceneStore((state) => state.isolateSelection);
  const xraySelection = useSceneStore((state) => state.xraySelection);
  const xrayOrganIds = useSceneStore((state) => state.xrayOrganIds);
  const disassembleSelection = useSceneStore((state) => state.disassembleSelection);
  const disassembledGroup = useSceneStore((state) => state.disassembledGroup);
  const explode = useSceneStore((state) => state.explode);
  const setExplode = useSceneStore((state) => state.setExplode);
  const applyCommand = useSceneStore((state) => state.applyCommand);
  const hideCurrent = useSceneStore((state) => state.hideSelection);
  const clearCurrent = useSceneStore((state) => state.clearSelection);
  const restoreHidden = useSceneStore((state) => state.unhideAll);
  const setHoveredId = useSceneStore((state) => state.setHovered);
  const openDiseasesForSelection = useNavigationStore((s) => s.openDiseasesForSelection);

  useEffect(() => {
    const handleKeyShortcut = (event: KeyboardEvent) => {
      const code = viewportKey(event);
      if (!code) return;

      switch (code) {
        case "i":
          isolateCurrent();
          event.preventDefault();
          break;
        case "h":
          hideCurrent();
          event.preventDefault();
          break;
        case "u":
          restoreHidden();
          event.preventDefault();
          break;
        case "c":
          clearCurrent();
          event.preventDefault();
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyShortcut);
    return () => window.removeEventListener("keydown", handleKeyShortcut);
  }, [isolateCurrent, hideCurrent, restoreHidden, clearCurrent]);

  const activeOrgans = selectedIds
    .map((id) => catalog[id])
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const [relatedDiseaseCount, setRelatedDiseaseCount] = useState(0);

  useEffect(() => {
    if (selectedIds.length === 0) {
      setRelatedDiseaseCount(0);
      return;
    }
    let cancelled = false;
    void import("@/features/diseases/catalog").then(({ diseasesForStructure }) => {
      if (cancelled) return;
      const count = new Set(
        selectedIds.flatMap((id) => diseasesForStructure(id, genderModel).map((d) => d.id)),
      ).size;
      setRelatedDiseaseCount(count);
    });
    return () => {
      cancelled = true;
    };
  }, [selectedIds, genderModel]);

  const primaryOrgan = activeOrgans[activeOrgans.length - 1];

  const constituentPreview = useMemo(() => {
    if (!primaryOrgan) return { groupLabel: "", partIds: [] as string[], isLiverSegments: false };
    if (selectedIds.length >= 2) {
      return { groupLabel: "", partIds: selectedIds, isLiverSegments: false };
    }
    return resolveConstituentParts(catalog, primaryOrgan.organ_id);
  }, [catalog, primaryOrgan, selectedIds]);

  const canDisassemble =
    disassembledGroup !== null || constituentPreview.partIds.length >= 2;

  if (activeOrgans.length === 0 && hiddenIds.length === 0) {
    return null;
  }

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-11 z-20 flex flex-col items-center gap-1.5 px-3">
      {activeOrgans.length > 0 && primaryOrgan && (
        <aside
          dir={fa ? "rtl" : "ltr"}
          aria-label={fa ? "کارت ساختار انتخاب‌شده" : "Selected structure card"}
          onMouseEnter={() => setHoveredId(primaryOrgan.organ_id)}
          onMouseLeave={() => setHoveredId(null)}
          className="pointer-events-auto w-full max-w-md rounded-2xl border border-teal-500/35 bg-slate-950/92 px-3.5 py-2.5 shadow-2xl backdrop-blur-2xl ring-1 ring-white/10"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-black/40"
                  style={{ backgroundColor: SYSTEM_COLOURS[primaryOrgan.system] }}
                />
                <span className="text-[10px] font-medium uppercase tracking-wider text-teal-300/90">
                  {fa
                    ? (PERSIAN_SYSTEM_NAMES[primaryOrgan.system] ?? primaryOrgan.system)
                    : primaryOrgan.system}
                </span>
                {activeOrgans.length > 1 && (
                  <span className="rounded-full bg-teal-500/20 px-1.5 py-0.2 text-[9.5px] font-semibold text-teal-200 ring-1 ring-teal-500/30">
                    {fa ? `${activeOrgans.length} ساختار` : `${activeOrgans.length} selected`}
                  </span>
                )}
              </div>

              <div className="mt-0.5 truncate text-sm font-semibold text-slate-100">
                {organLabel(primaryOrgan)}
              </div>
              <div className="truncate text-[11px] italic text-slate-400">
                {organSubtitle(primaryOrgan)}
              </div>
            </div>

            <button
              type="button"
              onClick={clearCurrent}
              title={fa ? "لغو انتخاب (C)" : "Clear selection (C)"}
              aria-label={fa ? "بستن کارت ساختار" : "Close structure card"}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-800 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <CardActionChip
              onClick={isolateCurrent}
              icon={<Focus className="h-3 w-3" />}
              hotkey="I"
              variant="teal"
            >
              {fa ? "ایزوله" : "Isolate"}
            </CardActionChip>

            {canDisassemble && (
              <CardActionChip
                onClick={disassembleSelection}
                icon={
                  disassembledGroup ? (
                    <Minimize2 className="h-3 w-3 text-emerald-300" />
                  ) : (
                    <Layers className="h-3 w-3 text-emerald-300" />
                  )
                }
                variant={disassembledGroup ? "teal" : "slate"}
              >
                {disassembledGroup
                  ? fa
                    ? "جمع کردن اجزا"
                    : "Assemble"
                  : fa
                    ? `باز کردن (${constituentPreview.partIds.length} جزء)`
                    : `Explode (${constituentPreview.partIds.length})`}
              </CardActionChip>
            )}

            <CardActionChip
              onClick={xraySelection}
              icon={<Sparkles className="h-3 w-3 text-cyan-300" />}
              variant={xrayOrganIds && xrayOrganIds.length > 0 ? "teal" : "slate"}
            >
              {fa ? "شفاف‌سازی اطراف" : "X-ray"}
            </CardActionChip>

            <CardActionChip
              onClick={hideCurrent}
              icon={<EyeOff className="h-3 w-3" />}
              hotkey="H"
            >
              {fa ? "پنهان" : "Hide"}
            </CardActionChip>

            {relatedDiseaseCount > 0 && (
              <CardActionChip
                onClick={openDiseasesForSelection}
                icon={<Stethoscope className="h-3 w-3 text-rose-300" />}
              >
                {fa ? `بیماری‌ها (${relatedDiseaseCount})` : `Diseases (${relatedDiseaseCount})`}
              </CardActionChip>
            )}

            <CardActionChip
              onClick={() => {
                window.dispatchEvent(new CustomEvent("hoomaan:open-chat"));
                window.dispatchEvent(
                  new CustomEvent("hoomaan:ask-organ", {
                    detail: {
                      label: organLabel(primaryOrgan),
                      subtitle: organSubtitle(primaryOrgan),
                    },
                  }),
                );
              }}
              icon={<MessageSquare className="h-3 w-3 text-cyan-300" />}
            >
              {fa ? "پرسش از دستیار" : "Ask AI"}
            </CardActionChip>
          </div>

          {disassembledGroup && (
            <div className="mt-2.5 border-t border-slate-800/90 pt-2">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-semibold text-emerald-300">
                  {fa
                    ? `اجزای تشکیل‌دهنده (${disassembledGroup.partIds.length} بخش)`
                    : `Constituent Parts (${disassembledGroup.partIds.length})`}
                </span>
                <div className="flex items-center gap-1" role="group" aria-label={fa ? "میزان بازشدن اجزا" : "Explode spread"}>
                  {[
                    { v: 0.45, lbl: "۰.۵×" },
                    { v: 0.9, lbl: "۱×" },
                    { v: 1.55, lbl: "۱.۵×" },
                  ].map((stop) => (
                    <button
                      key={stop.v}
                      type="button"
                      onClick={() => setExplode(stop.v)}
                      className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold transition ${
                        Math.abs(explode - stop.v) < 0.15
                          ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200"
                          : "border-slate-700/80 bg-slate-900 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {stop.lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-1.5 flex max-h-24 flex-wrap gap-1 overflow-y-auto pe-0.5">
                {disassembledGroup.partIds.map((partId) => {
                  const part = catalog[partId];
                  if (!part) return null;
                  const isCurrent = selectedIds.includes(partId);
                  return (
                    <button
                      key={partId}
                      type="button"
                      onClick={() => applyCommand({ action: "focus_organ", organ_id: partId })}
                      className={`rounded-lg border px-2 py-0.5 text-[10.5px] transition ${
                        isCurrent
                          ? "border-teal-400 bg-teal-500/25 font-semibold text-teal-100"
                          : "border-slate-800 bg-slate-900/85 text-slate-300 hover:border-teal-500/45 hover:text-white"
                      }`}
                    >
                      {part.name_en}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </aside>
      )}

      {hiddenIds.length > 0 && (
        <button
          type="button"
          onClick={restoreHidden}
          className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-slate-950/90 px-3 py-1 text-[11px] font-medium text-amber-200 shadow-xl backdrop-blur-xl transition hover:border-amber-400 hover:bg-amber-950/50"
        >
          <RotateCcw className="h-3 w-3" />
          <span>
            {fa
              ? `بازگردانی ${hiddenIds.length} ساختار پنهان`
              : `Restore ${hiddenIds.length} hidden`}
          </span>
          <kbd className="rounded bg-slate-800 px-1 text-[9px] text-slate-400">U</kbd>
        </button>
      )}
    </div>
  );
}

function CardActionChip({
  children,
  onClick,
  icon,
  hotkey,
  variant = "slate",
}: {
  children: React.ReactNode;
  onClick: () => void;
  icon?: React.ReactNode;
  hotkey?: string;
  variant?: "slate" | "teal";
}) {
  const styles =
    variant === "teal"
      ? "border-teal-500/45 bg-teal-500/15 text-teal-100 hover:border-teal-400 hover:bg-teal-500/25"
      : "border-slate-700/80 bg-slate-900/90 text-slate-200 hover:border-teal-500/45 hover:text-white";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${styles}`}
    >
      {icon}
      <span>{children}</span>
      {hotkey && (
        <kbd className="ms-0.5 rounded bg-slate-800/90 px-1 text-[9px] text-slate-400">
          {hotkey}
        </kbd>
      )}
    </button>
  );
}
