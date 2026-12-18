import {
  ArrowUpRight,
  CalendarCheck,
  ClipboardCheck,
  Eye,
  HeartPulse,
  MapPin,
  Microscope,
  RefreshCw,
  Scissors,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { GenderModel, ManifestOrgan, SceneCommand } from "@/lib/schemas";
import type { MicroAnatomyScene } from "@/stores/navigationStore";
import { useSceneStore } from "@/stores/sceneStore";
import { resolveDiseaseReviewMeta, type Disease } from "./catalog";

export const DISEASE_CATEGORY_STYLES: Record<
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

export interface DiseaseCardProps {
  disease: Disease;
  fa: boolean;
  model: GenderModel;
  organs: Record<string, ManifestOrgan>;
  isSimulating: boolean;
  onSimulate: (d: Disease) => void;
  onClearSimulation: () => void;
  onIsolate: (d: Disease) => void;
  onSwitchModel: (nextModel: GenderModel) => void;
  onApplyCommand: (cmd: SceneCommand) => void;
  onOpenSurgicalSpace: (spaceId: string) => void;
  onOpenMicroAnatomy: (scene: MicroAnatomyScene) => void;
}

export function DiseaseCard({
  disease: d,
  fa,
  model,
  organs,
  isSimulating,
  onSimulate,
  onClearSimulation,
  onIsolate,
  onSwitchModel,
  onApplyCommand,
  onOpenSurgicalSpace,
  onOpenMicroAnatomy,
}: DiseaseCardProps) {
  const categoryMeta = DISEASE_CATEGORY_STYLES[d.category] || DISEASE_CATEGORY_STYLES.digestive;
  const reviewMeta = resolveDiseaseReviewMeta(d);

  const hasMappedSites = d.sites.some((site) =>
    (site[model] ?? []).some((id) => Boolean(organs[id])),
  );
  const alternateModel: GenderModel = model === "male" ? "female" : "male";
  const hasAlternateModelSites = d.sites.some((site) => (site[alternateModel]?.length ?? 0) > 0);

  return (
    <article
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
        <span
          className="inline-flex items-center gap-1 text-[10px] text-slate-500"
          title={`${reviewMeta.reviewedBy} (${reviewMeta.lastReviewed})`}
        >
          <CalendarCheck size={11} className="text-teal-400/70" aria-hidden="true" />
          {fa ? `بازبینی ${reviewMeta.lastReviewed}` : `Reviewed ${reviewMeta.lastReviewed}`}
        </span>
      </div>

      <h3 className="mt-2 text-sm font-bold text-slate-100">{fa ? d.name.fa : d.name.en}</h3>
      <p className="text-xs italic text-slate-400" dir="ltr">
        {fa ? d.name.en : d.name.fa}
      </p>

      {/* 3D Pathology Simulation Trigger or Model Switch Notice */}
      {hasMappedSites ? (
        <div className="mt-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => (isSimulating ? onClearSimulation() : onSimulate(d))}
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
            onClick={() => onIsolate(d)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800/80 px-2.5 py-2 text-[11px] font-medium text-slate-200 transition hover:border-teal-400/40 hover:text-teal-200"
          >
            <Eye size={13} aria-hidden="true" />
            {fa ? "ایزوله" : "Isolate"}
          </button>
        </div>
      ) : (
        hasAlternateModelSites && (
          <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-amber-500/25 bg-amber-950/30 px-3 py-2 text-[11px] text-amber-200">
            <span>
              {alternateModel === "male"
                ? fa
                  ? "این بیماری فعلاً روی مدل مرد نگاشت سه‌بعدی کامل دارد."
                  : "Full 3D structure mapping is available on the Male model."
                : fa
                  ? "این بیماری مختص ساختارهای کالبدی مدل زن است."
                  : "This condition maps to structures on the Female model."}
            </span>
            <button
              type="button"
              onClick={() => onSwitchModel(alternateModel)}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-amber-400/35 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-100 transition hover:bg-amber-500/25"
            >
              <RefreshCw size={11} aria-hidden="true" />
              {alternateModel === "male"
                ? fa
                  ? "مدل مرد"
                  : "Male Model"
                : fa
                  ? "مدل زن"
                  : "Female Model"}
            </button>
          </div>
        )
      )}

      {/* Cross-module clinical links */}
      {(d.linkedSurgicalSpaceId || d.linkedMicroAnatomy || d.linkedCardiacOverlay) && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {d.linkedSurgicalSpaceId && (
            <button
              type="button"
              onClick={() => onOpenSurgicalSpace(d.linkedSurgicalSpaceId!)}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-400/30 bg-amber-500/10 px-2 py-1 text-[11px] font-medium text-amber-200 transition hover:bg-amber-500/20"
            >
              <Scissors size={12} aria-hidden="true" />
              {fa ? "فضای جراحی مرتبط" : "Linked Surgical Space"}
            </button>
          )}
          {d.linkedMicroAnatomy && (
            <button
              type="button"
              onClick={() => onOpenMicroAnatomy(d.linkedMicroAnatomy!)}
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

      <p className="mt-3 text-xs leading-6 text-slate-300">{fa ? d.summary.fa : d.summary.en}</p>
      <p className="mt-2 text-xs leading-6 text-slate-300/90">
        <strong className="text-slate-200">
          {fa ? "پیامد فیزیوپاتولوژیک: " : "Pathophysiology: "}
        </strong>
        {fa ? d.effect.fa : d.effect.en}
      </p>

      {d.symptoms && (
        <div className="mt-2.5 rounded-lg border border-sky-500/20 bg-sky-500/10 p-2.5 text-xs text-sky-100">
          <strong className="mb-1 block text-sky-300">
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
                <MapPin size={13} className="shrink-0 text-teal-400" aria-hidden="true" />
                {fa ? site.fa : site.en}
              </span>
              {isMapped ? (
                <button
                  type="button"
                  aria-label={fa ? `نمایش ${site.fa} در مدل` : `Show ${site.en} on model`}
                  onClick={() => {
                    const organ = organs[ids[0]!]!;
                    onApplyCommand({
                      action: "set_layer_visibility",
                      system: organ.system,
                      visible: true,
                    });
                    onApplyCommand({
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
        <span className="max-w-[80%] truncate" title={d.source}>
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
}
