import { useEffect, useState } from "react";
import { Activity, AlertCircle, BookOpen, Crosshair, Search, Stethoscope, Trash2 } from "lucide-react";
import { useInterfaceLanguage } from "@/stores/interfaceLanguage";
import { useSceneStore, type PathologyOrganRole } from "@/stores/sceneStore";
import { useNavigationStore } from "@/stores/navigationStore";
import {
  diseases,
  diseasesForStructure,
  getDiseasePathologySpec,
  resolveDiseaseOrganEffects,
  searchDiseases,
  type Disease,
  type DiseaseStage,
} from "./catalog";
import { DiseaseCard } from "./DiseaseCard";
import { MondoSearch } from "./MondoSearch";
import { OntologySites } from "./OntologySites";

const ROLE_BADGE_META: Record<
  PathologyOrganRole,
  { fa: string; en: string; className: string }
> = {
  primary: {
    fa: "منشأ اولیه",
    en: "Primary",
    className: "border-rose-400/40 bg-rose-500/20 text-rose-200",
  },
  secondary_hemodynamic: {
    fa: "پیامد همودینامیک",
    en: "Hemodynamic",
    className: "border-amber-400/40 bg-amber-500/20 text-amber-200",
  },
  secondary_mechanical: {
    fa: "پیامد مکانیکی",
    en: "Mechanical",
    className: "border-orange-400/40 bg-orange-500/20 text-orange-200",
  },
  systemic: {
    fa: "پیامد سیستمیک",
    en: "Systemic",
    className: "border-purple-400/40 bg-purple-500/20 text-purple-200",
  },
};

export function DiseasePanel() {
  const fa = useInterfaceLanguage((s) => s.language === "fa");
  const model = useSceneStore((s) => s.genderModel);
  const setGenderModel = useSceneStore((s) => s.setGenderModel);
  const organs = useSceneStore((s) => s.organs);
  const selected = useSceneStore((s) => s.selectedOrganIds);
  const pathologyOverlays = useSceneStore((s) => s.pathologyOverlays);
  const apply = useSceneStore((s) => s.applyCommand);
  const isolateSurgicalSpace = useSceneStore((s) => s.isolateSurgicalSpace);

  const [query, setQuery] = useState("");
  const [activeDiseaseId, setActiveDiseaseId] = useState<string | null>(null);
  const [activeStage, setActiveStage] = useState<DiseaseStage>(3);
  const selectedOnly = useNavigationStore((s) => s.diseaseSelectedOnly);
  const setSelectedOnly = useNavigationStore((s) => s.setDiseaseSelectedOnly);
  const openSurgicalAtlas = useNavigationStore((s) => s.openSurgicalAtlas);
  const setMicroAnatomyScene = useNavigationStore((s) => s.setMicroAnatomyScene);

  useEffect(() => {
    if (selected.length > 0) {
      setSelectedOnly(true);
    }
  }, [selected, setSelectedOnly]);

  const activeOverlayCount = Object.keys(pathologyOverlays).length;
  const activeDisease = activeDiseaseId
    ? diseases.find((d) => d.id === activeDiseaseId) ?? null
    : null;
  const activeStageEffects = activeDisease
    ? resolveDiseaseOrganEffects(activeDisease, model, activeStage, organs)
    : [];

  function clearSimulation() {
    apply({ action: "clear_pathology_overlays" });
    setActiveDiseaseId(null);
  }

  function simulateDisease(d: Disease, stageOverride?: DiseaseStage, shouldFocus = true) {
    const targetStage: DiseaseStage = stageOverride ?? (d.stages ? 3 : 3);
    const resolvedEffects = resolveDiseaseOrganEffects(d, model, targetStage, organs);
    if (resolvedEffects.length === 0) return;

    const spec = getDiseasePathologySpec(d);
    apply({ action: "clear_pathology_overlays" });

    const seenSystems = new Set<string>();
    for (const eff of resolvedEffects) {
      const organ = organs[eff.organId]!;
      if (!seenSystems.has(organ.system)) {
        seenSystems.add(organ.system);
        apply({
          action: "set_layer_visibility",
          system: organ.system,
          visible: true,
        });
      }
      apply({
        action: "apply_pathology_overlay",
        organ_id: eff.organId,
        pathology: eff.kind,
        severity: eff.severity,
        ...(eff.scaleMultiplier !== undefined ? { scale_multiplier: eff.scaleMultiplier } : {}),
        ...(eff.surfacePattern !== undefined ? { surface_pattern: eff.surfacePattern } : {}),
        ...(eff.role !== undefined ? { role: eff.role } : {}),
        ...(eff.mechanismFa !== undefined ? { mechanism_fa: eff.mechanismFa } : {}),
        ...(eff.mechanismEn !== undefined ? { mechanism_en: eff.mechanismEn } : {}),
      });
    }

    if (spec.rhythmId) {
      apply({
        action: "set_heart_rhythm",
        rhythm: spec.rhythmId,
      });
    }

    if (shouldFocus) {
      apply({
        action: "focus_organ",
        organ_id: resolvedEffects[0]!.organId,
      });
    }
    setActiveStage(targetStage);
    setActiveDiseaseId(d.id);
  }

  function changeSimulationStage(nextStage: DiseaseStage) {
    if (!activeDisease) return;
    simulateDisease(activeDisease, nextStage, false);
  }

  function isolateAffectedDisease(d: Disease) {
    const stageToUse: DiseaseStage = activeDiseaseId === d.id ? activeStage : 3;
    const resolvedEffects = resolveDiseaseOrganEffects(d, model, stageToUse, organs);
    if (resolvedEffects.length === 0) return;
    simulateDisease(d, stageToUse, true);
    apply({
      action: "isolate_structures",
      organ_ids: resolvedEffects.map((e) => e.organId),
    });
  }

  const matches = searchDiseases(query);
  const related = new Set(
    selected.flatMap((id) => diseasesForStructure(id, model).map((d) => d.id)),
  );
  const shown = selectedOnly ? matches.filter((d) => related.has(d.id)) : matches;

  return (
    <section
      className="h-full overflow-y-auto px-4 py-5 text-slate-200"
      aria-label={fa ? "کتابخانه بیماری‌ها" : "Disease library"}
    >
      {/* Header card with academic provenance */}
      <div className="rounded-2xl border border-teal-400/20 bg-gradient-to-br from-teal-950/80 via-slate-900 to-slate-950 p-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-400/15 text-teal-300">
            <Stethoscope size={18} aria-hidden="true" />
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-teal-400/30 bg-teal-400/10 px-2 py-0.5 text-[10px] text-teal-200">
            <BookOpen size={11} />
            Robbins & Harrison
          </span>
        </div>
        <p className="mt-2 text-[10px] font-semibold tracking-widest text-teal-300">
          HOOMAAN · {fa ? "اطلس پاتولوژی بالینی" : "CLINICAL PATHOLOGY ATLAS"}
        </p>
        <h2 className="mt-1 text-base font-bold text-white">
          {fa ? "بیماری‌ها و آسیب‌شناسی کالبد" : "Pathology & Clinical Conditions"}
        </h2>
        <p className="mt-1.5 text-xs leading-5 text-slate-300">
          {fa
            ? "پیوند میان ساختارهای کالبدی و بیماری‌های بالینی بر پایه رابینز و هاریسون."
            : "Direct correlation between 3D organs and clinical diseases from Robbins & Harrison."}
        </p>
      </div>

      {/* Search Input */}
      <label className="relative mt-4 block">
        <span className="sr-only">{fa ? "جست‌وجوی بیماری" : "Search diseases"}</span>
        <Search
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute top-3 text-slate-400"
          style={fa ? { right: 12 } : { left: 12 }}
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={fa ? "نام بیماری، علائم یا اندام…" : "Search disease, symptoms, or organ…"}
          className={`w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 text-sm outline-none placeholder:text-slate-500 focus:border-teal-400 focus:ring-2 focus:ring-teal-400/30 ${
            fa ? "pr-10 pl-3" : "pl-10 pr-3"
          }`}
        />
      </label>

      {/* Filter by selection toggle */}
      <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
        <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-300">
          <input
            type="checkbox"
            checked={selectedOnly}
            onChange={(e) => setSelectedOnly(e.target.checked)}
            className="h-4 w-4 rounded accent-teal-400"
          />
          <span className="font-medium">
            {fa ? "فقط بیماری‌های عضو انتخاب‌شده" : "Only linked to current selection"}
          </span>
        </label>
        {selected.length > 0 && (
          <span className="rounded-full bg-teal-500/20 px-2 py-0.5 text-[10px] font-semibold text-teal-300">
            {selected.length} {fa ? "عضو انتخابی" : "selected"}
          </span>
        )}
      </div>

      {/* Active 3D pathology simulation banner + Multi-Organ Stage Cascade */}
      {activeOverlayCount > 0 && (
        <div className="mt-3 rounded-xl border border-rose-500/35 bg-rose-950/40 p-3 text-xs text-rose-200">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-medium">
              <Activity size={14} className="animate-pulse text-rose-400" aria-hidden="true" />
              {fa
                ? `شبیه‌سازی فعال روی ${activeOverlayCount} ساختار سه‌بعدی`
                : `Pathology active on ${activeOverlayCount} 3D structure(s)`}
            </span>
            <button
              type="button"
              onClick={clearSimulation}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-400/30 bg-rose-500/20 px-2.5 py-1 text-[11px] font-semibold text-rose-100 transition hover:bg-rose-500/35"
            >
              <Trash2 size={12} aria-hidden="true" />
              {fa ? "پاک‌کردن اثر" : "Clear"}
            </button>
          </div>

          {activeDisease?.stages && activeDisease.stages.length > 0 && (
            <div className="mt-3 space-y-2.5 border-t border-rose-500/20 pt-2.5">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-semibold text-rose-100">
                  {fa ? "مرحله پیشرفت بیماری:" : "Disease Progression Stage:"}
                </span>
                <div className="flex items-center gap-1" role="group" aria-label={fa ? "مراحل بیماری" : "Disease stages"}>
                  {activeDisease.stages.map((st) => {
                    const selectedStage = activeStage === st.stage;
                    return (
                      <button
                        key={st.stage}
                        type="button"
                        onClick={() => changeSimulationStage(st.stage)}
                        className={`rounded-lg border px-2 py-0.5 text-[11px] font-semibold transition ${
                          selectedStage
                            ? "border-teal-400 bg-teal-500/25 text-teal-100"
                            : "border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500"
                        }`}
                      >
                        {fa ? `مرحله ${st.stage}` : `Stage ${st.stage}`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {(() => {
                const currentStageMeta = activeDisease.stages.find((s) => s.stage === activeStage);
                if (!currentStageMeta) return null;
                return (
                  <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-2 text-[11px] leading-5 text-slate-300">
                    <p className="font-semibold text-teal-300">
                      {fa ? currentStageMeta.label.fa : currentStageMeta.label.en}
                    </p>
                    <p className="mt-0.5">
                      {fa ? currentStageMeta.summary.fa : currentStageMeta.summary.en}
                    </p>
                  </div>
                );
              })()}

              {/* Multi-organ cascade breakdown */}
              <div className="space-y-1.5">
                <p className="text-[10px] font-semibold tracking-wide text-slate-400">
                  {fa ? "آبشار اندام‌های درگیر (برای تمرکز دوربین کلیک کنید):" : "Affected Organ Cascade (click to focus):"}
                </p>
                {activeStageEffects.map((eff) => {
                  const roleMeta = ROLE_BADGE_META[eff.role ?? "primary"];
                  const pctDelta =
                    eff.scaleMultiplier !== undefined && eff.scaleMultiplier !== 1
                      ? Math.round((eff.scaleMultiplier - 1) * 100)
                      : null;
                  return (
                    <button
                      key={eff.organId}
                      type="button"
                      onClick={() => apply({ action: "focus_organ", organ_id: eff.organId })}
                      className="w-full rounded-lg border border-slate-800 bg-slate-950/75 p-2 text-start transition hover:border-teal-400/50 hover:bg-slate-900"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-100">
                          <Crosshair size={11} className="text-teal-400" aria-hidden="true" />
                          {fa ? eff.labelFa : eff.labelEn}
                        </span>
                        <div className="flex items-center gap-1">
                          {pctDelta !== null && (
                            <span
                              dir="ltr"
                              className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                pctDelta > 0
                                  ? "bg-amber-500/20 text-amber-200"
                                  : "bg-sky-500/20 text-sky-200"
                              }`}
                            >
                              {pctDelta > 0 ? `+${pctDelta}%` : `${pctDelta}%`}
                            </span>
                          )}
                          <span className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${roleMeta.className}`}>
                            {fa ? roleMeta.fa : roleMeta.en}
                          </span>
                        </div>
                      </div>
                      {(eff.mechanismFa || eff.mechanismEn) && (
                        <p className="mt-1 text-[11px] leading-4 text-slate-400">
                          {fa ? eff.mechanismFa : eff.mechanismEn}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Results status */}
      <p className="mt-3 text-xs leading-5 text-slate-400" role="status">
        {fa
          ? `${shown.length} بیماری بالینی تدوین‌شده بر پایه مراجع پزشکی ۲۰۲۴-۲۰۲۶`
          : `${shown.length} clinical conditions compiled from medical references`}
      </p>

      {/* Disease Cards */}
      <div className="mt-3 space-y-3">
        {shown.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-700 p-5 text-center text-xs leading-6 text-slate-400">
            <AlertCircle size={20} className="mx-auto mb-2 text-amber-400/70" />
            <p>
              {fa
                ? "بیماری مرتبطی برای این عضو یا عبارت جستجو یافت نشد."
                : "No matching conditions found for this selection or query."}
            </p>
            {selectedOnly && (
              <button
                type="button"
                onClick={() => setSelectedOnly(false)}
                className="mt-2 text-teal-400 underline underline-offset-4 hover:text-teal-300"
              >
                {fa ? "مشاهده تمام بیماری‌های اطلس" : "Browse all atlas conditions"}
              </button>
            )}
          </div>
        )}

        {shown.map((d) => (
          <DiseaseCard
            key={d.id}
            disease={d}
            fa={fa}
            model={model}
            organs={organs}
            isSimulating={activeDiseaseId === d.id && activeOverlayCount > 0}
            onSimulate={simulateDisease}
            onClearSimulation={clearSimulation}
            onIsolate={isolateAffectedDisease}
            onSwitchModel={setGenderModel}
            onApplyCommand={apply}
            onOpenSurgicalSpace={(spaceId) => {
              isolateSurgicalSpace(spaceId);
              openSurgicalAtlas();
            }}
            onOpenMicroAnatomy={(scene) => setMicroAnatomyScene(scene)}
          />
        ))}
      </div>

      <OntologySites query={query} selectedOnly={selectedOnly} fa={fa} />
      {!selectedOnly && <MondoSearch query={query} fa={fa} />}
    </section>
  );
}
