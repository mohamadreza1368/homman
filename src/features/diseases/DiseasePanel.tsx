import { useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  ClipboardCheck,
  Eye,
  HeartPulse,
  MapPin,
  Microscope,
  Scissors,
  Search,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Trash2,
} from "lucide-react";
import { useInterfaceLanguage } from "@/stores/interfaceLanguage";
import { useSceneStore } from "@/stores/sceneStore";
import { useNavigationStore } from "@/stores/navigationStore";
import {
  diseasesForStructure,
  getDiseasePathologySpec,
  searchDiseases,
  type Disease,
} from "./catalog";
import { MondoSearch } from "./MondoSearch";
import { OntologySites } from "./OntologySites";

const CATEGORY_STYLES: Record<
  Disease["category"],
  { fa: string; en: string; badgeClass: string }
> = {
  cardiovascular: {
    fa: "قلبی — عروقی",
    en: "Cardiovascular",
    badgeClass: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  },
  respiratory: {
    fa: "دستگاه تنفس",
    en: "Respiratory",
    badgeClass: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
  },
  digestive: {
    fa: "دستگاه گوارش",
    en: "Digestive & Hepatobiliary",
    badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  renal: {
    fa: "کلیه و مجاری ادرار",
    en: "Renal & Urinary",
    badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
  nervous: {
    fa: "مغز و دستگاه عصبی",
    en: "Neurological & CNS",
    badgeClass: "bg-purple-500/15 text-purple-300 border-purple-500/30",
  },
  endocrine: {
    fa: "غدد درون‌ریز",
    en: "Endocrine & Metabolic",
    badgeClass: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  },
  skeletal: {
    fa: "اسکلتی — عضلانی",
    en: "Musculoskeletal",
    badgeClass: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  },
  reproductive: {
    fa: "دستگاه تناسلی",
    en: "Reproductive System",
    badgeClass: "bg-pink-500/15 text-pink-300 border-pink-500/30",
  },
};

export function DiseasePanel() {
  const fa = useInterfaceLanguage((s) => s.language === "fa");
  const model = useSceneStore((s) => s.genderModel);
  const organs = useSceneStore((s) => s.organs);
  const selected = useSceneStore((s) => s.selectedOrganIds);
  const pathologyOverlays = useSceneStore((s) => s.pathologyOverlays);
  const apply = useSceneStore((s) => s.applyCommand);
  const [query, setQuery] = useState("");
  const [activeDiseaseId, setActiveDiseaseId] = useState<string | null>(null);
  const selectedOnly = useNavigationStore((s) => s.diseaseSelectedOnly);
  const setSelectedOnly = useNavigationStore((s) => s.setDiseaseSelectedOnly);
  const openSurgicalAtlas = useNavigationStore((s) => s.openSurgicalAtlas);
  const setMicroAnatomyScene = useNavigationStore((s) => s.setMicroAnatomyScene);
  const isolateSurgicalSpace = useSceneStore((s) => s.isolateSurgicalSpace);

  useEffect(() => {
    if (selected.length > 0) {
      setSelectedOnly(true);
    }
  }, [selected, setSelectedOnly]);

  const activeOverlayCount = Object.keys(pathologyOverlays).length;

  function clearSimulation() {
    apply({ action: "clear_pathology_overlays" });
    setActiveDiseaseId(null);
  }

  function simulateDisease(d: Disease) {
    const mappedOrganIds = Array.from(
      new Set(
        d.sites.flatMap((site) => (site[model] ?? []).filter((id) => Boolean(organs[id]))),
      ),
    );
    if (mappedOrganIds.length === 0) return;

    const spec = getDiseasePathologySpec(d);
    apply({ action: "clear_pathology_overlays" });

    const seenSystems = new Set<string>();
    for (const organId of mappedOrganIds) {
      const organ = organs[organId]!;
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
        organ_id: organId,
        pathology: spec.kind,
        severity: spec.severity,
      });
    }

    if (spec.rhythmId) {
      apply({
        action: "set_heart_rhythm",
        rhythm: spec.rhythmId,
      });
    }

    apply({
      action: "focus_organ",
      organ_id: mappedOrganIds[0]!,
    });
    setActiveDiseaseId(d.id);
  }

  function isolateAffectedDisease(d: Disease) {
    const mappedOrganIds = Array.from(
      new Set(
        d.sites.flatMap((site) => (site[model] ?? []).filter((id) => Boolean(organs[id]))),
      ),
    );
    if (mappedOrganIds.length === 0) return;
    simulateDisease(d);
    apply({
      action: "isolate_structures",
      organ_ids: mappedOrganIds,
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

      {/* Active 3D pathology simulation banner */}
      {activeOverlayCount > 0 && (
        <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-rose-500/35 bg-rose-950/40 px-3 py-2 text-xs text-rose-200">
          <span className="flex items-center gap-1.5 font-medium">
            <Activity size={14} className="text-rose-400 animate-pulse" aria-hidden="true" />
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

        {shown.map((d) => {
          const categoryMeta = CATEGORY_STYLES[d.category] || CATEGORY_STYLES.digestive;
          const hasMappedSites = d.sites.some((site) =>
            (site[model] ?? []).some((id) => Boolean(organs[id])),
          );
          const isSimulating = activeDiseaseId === d.id && activeOverlayCount > 0;

          return (
            <article
              key={d.id}
              className={`rounded-2xl border p-4 shadow-lg transition-all ${
                isSimulating
                  ? "border-rose-500/60 bg-slate-900/95 ring-1 ring-rose-500/30"
                  : "border-slate-800 bg-slate-900/90 hover:border-slate-700"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`inline-block rounded-md border px-2 py-0.5 text-[10px] font-semibold ${categoryMeta.badgeClass}`}
                >
                  {fa ? categoryMeta.fa : categoryMeta.en}
                </span>
                <span className="text-[10px] text-slate-500">{d.id}</span>
              </div>

              <h3 className="mt-2 text-sm font-bold text-slate-100">
                {fa ? d.name.fa : d.name.en}
              </h3>
              <p className="text-xs italic text-slate-400" dir="ltr">
                {fa ? d.name.en : d.name.fa}
              </p>

              {/* 3D Pathology Simulation Trigger */}
              {hasMappedSites && (
                <div className="mt-3 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => (isSimulating ? clearSimulation() : simulateDisease(d))}
                    className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition active:scale-[0.99] ${
                      isSimulating
                        ? "border border-rose-400/40 bg-rose-500/20 text-rose-200 hover:bg-rose-500/30"
                        : "border border-teal-400/30 bg-teal-500/15 text-teal-200 hover:bg-teal-500/25"
                    }`}
                  >
                    {isSimulating ? (
                      <>
                        <Trash2 size={14} aria-hidden="true" />
                        {fa ? "فعال روی مدل ۳D · پاک‌کردن اثر" : "Active in 3D · Clear Effect"}
                      </>
                    ) : (
                      <>
                        <Sparkles size={14} aria-hidden="true" />
                        {fa ? "شبیه‌سازی اثر بیماری روی مدل ۳D" : "Simulate Pathology on 3D Model"}
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    title={fa ? "ایزوله‌سازی اندام درگیر و شفاف‌سازی بافت‌های اطراف" : "Isolate affected organ"}
                    onClick={() => isolateAffectedDisease(d)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800/80 px-2.5 py-2 text-[11px] font-medium text-slate-200 transition hover:border-teal-400/40 hover:text-teal-200"
                  >
                    <Eye size={13} aria-hidden="true" />
                    {fa ? "ایزوله" : "Isolate"}
                  </button>
                </div>
              )}

              {/* Cross-module clinical links */}
              {(d.linkedSurgicalSpaceId || d.linkedMicroAnatomy || d.linkedCardiacOverlay) && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {d.linkedSurgicalSpaceId && (
                    <button
                      type="button"
                      onClick={() => {
                        isolateSurgicalSpace(d.linkedSurgicalSpaceId!);
                        openSurgicalAtlas();
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-400/30 bg-amber-500/10 px-2 py-1 text-[11px] font-medium text-amber-200 transition hover:bg-amber-500/20"
                    >
                      <Scissors size={12} aria-hidden="true" />
                      {fa ? "فضای جراحی مرتبط" : "Linked Surgical Space"}
                    </button>
                  )}
                  {d.linkedMicroAnatomy && (
                    <button
                      type="button"
                      onClick={() => setMicroAnatomyScene(d.linkedMicroAnatomy!)}
                      className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-2 py-1 text-[11px] font-medium text-cyan-200 transition hover:bg-cyan-500/20"
                    >
                      <Microscope size={12} aria-hidden="true" />
                      {fa ? "میکروآناتومی ۳D" : "3D Micro-Anatomy"}
                    </button>
                  )}
                  {d.linkedCardiacOverlay && (
                    <button
                      type="button"
                      onClick={() => {
                        const st = useSceneStore.getState();
                        if (!st.conductionSystemVisible) st.toggleConductionSystem();
                        if (!st.ecgLeadsVisible) st.toggleEcgLeads();
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-400/30 bg-rose-500/10 px-2 py-1 text-[11px] font-medium text-rose-200 transition hover:bg-rose-500/20"
                    >
                      <HeartPulse size={12} aria-hidden="true" />
                      {fa ? "هدایت قلبی و ECG" : "Conduction & ECG"}
                    </button>
                  )}
                </div>
              )}

              <p className="mt-3 text-xs leading-6 text-slate-300">
                {fa ? d.summary.fa : d.summary.en}
              </p>
              <p className="mt-2 text-xs leading-6 text-slate-300/90">
                <strong className="text-slate-200">
                  {fa ? "پیامد فیزیوپاتولوژیک: " : "Pathophysiology: "}
                </strong>
                {fa ? d.effect.fa : d.effect.en}
              </p>

              {d.symptoms && (
                <div className="mt-2.5 rounded-lg border border-sky-500/20 bg-sky-500/10 p-2.5 text-xs text-sky-100">
                  <strong className="block mb-1 text-sky-300">
                    {fa ? "علائم و نشانه‌های بیمار:" : "Patient Symptoms:"}
                  </strong>
                  <ul className="list-disc space-y-0.5 ps-4 text-[11px] leading-5 text-sky-100/90">
                    {(fa ? d.symptoms.fa : d.symptoms.en).map((sym) => (
                      <li key={sym}>{sym}</li>
                    ))}
                  </ul>
                </div>
              )}

              {d.regionalEffects && (
                <div className="mt-2 rounded-lg border border-purple-500/20 bg-purple-500/10 p-2 text-xs text-purple-100/90">
                  <strong className="text-purple-300">
                    {fa ? "اثر منطقه‌ای و انتشار: " : "Regional & Referred Effects: "}
                  </strong>
                  {fa ? d.regionalEffects.fa : d.regionalEffects.en}
                </div>
              )}

              {d.clinicalSigns && (
                <div className="mt-2 rounded-lg border border-amber-500/20 bg-amber-500/10 p-2 text-xs text-amber-200/90">
                  <strong>{fa ? "تظاهرات بالینی: " : "Clinical signs: "}</strong>
                  {fa ? d.clinicalSigns.fa : d.clinicalSigns.en}
                </div>
              )}

              {d.diagnosticCriteria && (
                <div className="mt-2 flex items-start gap-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-2 text-xs text-emerald-100/90">
                  <ClipboardCheck size={14} className="mt-0.5 shrink-0 text-emerald-400" aria-hidden="true" />
                  <div>
                    <strong className="text-emerald-300">
                      {fa ? "معیارهای تشخیصی: " : "Diagnostic Criteria: "}
                    </strong>
                    {fa ? d.diagnosticCriteria.fa : d.diagnosticCriteria.en}
                  </div>
                </div>
              )}

              {d.redFlags && (
                <div className="mt-2 flex items-start gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/15 p-2 text-xs text-rose-100">
                  <ShieldAlert size={14} className="mt-0.5 shrink-0 text-rose-400" aria-hidden="true" />
                  <div>
                    <strong className="text-rose-300">
                      {fa ? "علائم خطر (Red Flags): " : "Red Flags: "}
                    </strong>
                    {fa ? d.redFlags.fa : d.redFlags.en}
                  </div>
                </div>
              )}

              {/* Mapped anatomical sites & 3D focus triggers */}
              <div className="mt-3.5 space-y-1.5">
                <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  {fa ? "ساختارهای درگیر در مدل سه‌بعدی:" : "Affected 3D Structures:"}
                </span>

                {d.sites.map((site) => {
                  const ids = site[model]?.filter((id) => organs[id]) ?? [];
                  const isMapped = ids.length > 0;

                  return (
                    <div
                      key={site.en}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-800/80 bg-slate-950/80 px-2.5 py-1.5"
                    >
                      <span className="flex items-center gap-1.5 text-xs text-slate-200">
                        <MapPin size={13} className="text-teal-400 shrink-0" aria-hidden="true" />
                        {fa ? site.fa : site.en}
                      </span>
                      {isMapped ? (
                        <button
                          type="button"
                          aria-label={fa ? `نمایش ${site.fa} در مدل` : `Show ${site.en} on model`}
                          onClick={() => {
                            const organ = organs[ids[0]!]!;
                            apply({
                              action: "set_layer_visibility",
                              system: organ.system,
                              visible: true,
                            });
                            apply({
                              action: "focus_organ",
                              organ_id: organ.organ_id,
                            });
                          }}
                          className="rounded-md bg-teal-400/15 px-2.5 py-0.5 text-xs font-semibold text-teal-300 transition hover:bg-teal-400/25 active:scale-95"
                        >
                          {fa ? "نمایش" : "Show"}
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-500">
                          {fa ? "مدل موجود نیست" : "Not mapped"}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Source attribution link */}
              <div className="mt-3.5 flex items-center justify-between border-t border-slate-800/80 pt-2 text-[11px] text-slate-400">
                <span className="truncate max-w-[80%]" title={d.source}>
                  {d.source}
                </span>
                <a
                  href={`https://scholar.google.com/scholar?q=${encodeURIComponent(d.name.en)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-0.5 text-teal-400 hover:text-teal-300"
                >
                  {fa ? "مرجع" : "Ref"}
                  <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              </div>
            </article>
          );
        })}
      </div>

      <OntologySites query={query} selectedOnly={selectedOnly} fa={fa} />
      {!selectedOnly && <MondoSearch query={query} fa={fa} />}
    </section>
  );
}
