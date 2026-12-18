import { useEffect, useState } from "react";
import {
  Compass,
  Crosshair,
  Eye,
  GitBranch,
  Layers,
  LayoutGrid,
  Maximize2,
  Palette,
  Radio,
  RotateCcw,
  Scan,
  Scissors,
  Sparkles,
  Sun,
  Tag,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

import { useInterfaceLanguage } from "@/stores/interfaceLanguage";
import { useNavigationStore } from "@/stores/navigationStore";
import { useScanStore } from "@/stores/scanStore";
import { GLASS_OPACITY, useSceneStore } from "@/stores/sceneStore";
import { useStudyViewsStore } from "@/stores/studyViewsStore";
import {
  DOLLY_IN,
  DOLLY_OUT,
  VIEW_FOR_KEY,
  VIEW_LABEL,
  VIEW_ORDER,
  zoomKeyFor,
  type AnatomicalView,
} from "./cameraViews";
import { getPedicleDefinition } from "./pedicleCatalog";
import { viewportKey } from "./viewportKeys";

const VIEW_LABEL_FA: Record<AnatomicalView, string> = {
  anterior: "قدامی",
  posterior: "خلفی",
  left: "چپ",
  right: "راست",
  superior: "فوقانی",
};

type ToolsSection = "views" | "dissect" | "clinical" | "studio";

/**
 * Compact 40x40 bottom-right floating "Scene tools" circular button + progressive-disclosure
 * glass popover housing camera viewpoints, dissection controls, clinical overlays, and studio lighting.
 * Replaces permanent multi-row viewport toolbars while keeping every keyboard shortcut active.
 */
export function SceneToolsPopover() {
  const fa = useInterfaceLanguage((s) => s.language === "fa");
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState<ToolsSection>("views");

  const fitView = useSceneStore((s) => s.fitView);
  const orientView = useSceneStore((s) => s.orientView);
  const dollyView = useSceneStore((s) => s.dollyView);
  const resetView = useSceneStore((s) => s.resetView);
  const showAllSystems = useSceneStore((s) => s.showAllSystems);
  const glassBody = useSceneStore((s) => s.glassBody);
  const manifest = useSceneStore((s) => s.manifest);
  const systemOpacity = useSceneStore((s) => s.systemOpacity);
  const bodyTone = useSceneStore((s) => s.bodyTone);
  const cycleBodyTone = useSceneStore((s) => s.cycleBodyTone);
  const explode = useSceneStore((s) => s.explode);
  const cycleExplode = useSceneStore((s) => s.cycleExplode);
  const halfDissection = useSceneStore((s) => s.halfDissection);
  const cycleHalfDissection = useSceneStore((s) => s.cycleHalfDissection);
  const dissectionDepth = useSceneStore((s) => s.dissectionDepth);
  const cycleDissectionDepth = useSceneStore((s) => s.cycleDissectionDepth);
  const selectedOrganIds = useSceneStore((s) => s.selectedOrganIds);
  const isolatedOrganIds = useSceneStore((s) => s.isolatedOrganIds);
  const isolatePedicle = useSceneStore((s) => s.isolatePedicle);
  const conductionVisible = useSceneStore((s) => s.conductionSystemVisible);
  const toggleConduction = useSceneStore((s) => s.toggleConductionSystem);
  const ecgLeadsVisible = useSceneStore((s) => s.ecgLeadsVisible);
  const toggleEcgLeads = useSceneStore((s) => s.toggleEcgLeads);
  const clinicalProceduresVisible = useSceneStore((s) => s.clinicalProceduresVisible);
  const toggleClinicalProcedures = useSceneStore((s) => s.toggleClinicalProcedures);
  const liverSegmentsMode = useSceneStore((s) => s.liverSegmentsMode);
  const toggleLiverSegmentsMode = useSceneStore((s) => s.toggleLiverSegmentsMode);
  const lightingPreset = useSceneStore((s) => s.lightingPreset ?? "studio");
  const setLightingPreset = useSceneStore((s) => s.setLightingPreset);
  const background = useSceneStore((s) => s.background);
  const setBackground = useSceneStore((s) => s.setBackground);
  const labelsVisible = useSceneStore((s) => s.labelsVisible);
  const setLabelsVisible = useSceneStore((s) => s.setLabelsVisible);

  const scanEnabled = useScanStore((s) => s.enabled);
  const toggleScan = useScanStore((s) => s.toggle);
  const wantedStudyViews = useStudyViewsStore((s) => s.wanted);
  const setWantedStudyViews = useStudyViewsStore((s) => s.setWanted);
  const colourLegendOpen = useNavigationStore((s) => s.colourLegendOpen);
  const setColourLegendOpen = useNavigationStore((s) => s.setColourLegendOpen);

  const studying = isolatedOrganIds !== null && isolatedOrganIds.length > 0;
  const isGlass =
    (manifest?.systems.length ?? 0) > 0 &&
    (manifest?.systems ?? []).every((entry) => systemOpacity[entry.system] === GLASS_OPACITY);

  const hasActiveModifiers =
    isGlass ||
    explode > 0 ||
    halfDissection !== "off" ||
    dissectionDepth > 0 ||
    scanEnabled ||
    conductionVisible ||
    ecgLeadsVisible ||
    clinicalProceduresVisible ||
    liverSegmentsMode;

  // Keep global 3D viewport camera & dissection keyboard shortcuts active at all times
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const key = viewportKey(event);
      if (key === null) return;

      const direction = zoomKeyFor(event);
      if (direction !== null) {
        event.preventDefault();
        dollyView(direction === "in" ? DOLLY_IN : DOLLY_OUT);
        return;
      }
      if (key === "f") {
        event.preventDefault();
        fitView();
        return;
      }
      if (key === "x") {
        event.preventDefault();
        cycleExplode();
        return;
      }
      const viewTarget = VIEW_FOR_KEY[key];
      if (viewTarget) {
        event.preventDefault();
        orientView(viewTarget);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dollyView, fitView, cycleExplode, orientView]);

  return (
    <div className="pointer-events-none absolute bottom-4 end-4 z-30 flex flex-col items-end gap-2">
      {open && (
        <section
          dir={fa ? "rtl" : "ltr"}
          aria-label={fa ? "ابزارهای صحنه و تشریح" : "Scene & dissection tools"}
          className="pointer-events-auto w-72 overflow-hidden rounded-2xl border border-slate-700/75 bg-slate-950/92 shadow-2xl backdrop-blur-2xl ring-1 ring-white/10"
        >
          {/* Header + compact 4-pill switcher */}
          <div className="flex items-center justify-between border-b border-slate-800/80 px-3 py-2">
            <span className="text-[11px] font-semibold tracking-wide text-teal-300">
              {fa ? "ابزارهای صحنه" : "Scene Tools"}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={resetView}
                title={fa ? "بازنشانی کامل نما" : "Reset full scene"}
                className="flex items-center gap-1 rounded-full border border-slate-700/80 bg-slate-900 px-2 py-0.5 text-[10px] text-slate-300 transition hover:border-rose-500/50 hover:text-rose-200"
              >
                <RotateCcw className="h-3 w-3" />
                <span>{fa ? "بازنشانی" : "Reset"}</span>
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={fa ? "بستن ابزارهای صحنه" : "Close scene tools"}
                className="flex h-6 w-6 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1 border-b border-slate-800/80 bg-slate-900/60 p-1.5">
            <SectionTab
              active={section === "views"}
              onClick={() => setSection("views")}
              icon={<Compass className="h-3.5 w-3.5" />}
              label={fa ? "نماها" : "Views"}
            />
            <SectionTab
              active={section === "dissect"}
              onClick={() => setSection("dissect")}
              icon={<Scissors className="h-3.5 w-3.5" />}
              label={fa ? "تشریح" : "Dissect"}
            />
            <SectionTab
              active={section === "clinical"}
              onClick={() => setSection("clinical")}
              icon={<Crosshair className="h-3.5 w-3.5" />}
              label={fa ? "بالینی" : "Clinical"}
            />
            <SectionTab
              active={section === "studio"}
              onClick={() => setSection("studio")}
              icon={<Sun className="h-3.5 w-3.5" />}
              label={fa ? "استودیو" : "Studio"}
            />
          </div>

          <div className="space-y-2.5 p-3">
            {section === "views" && (
              <>
                <div className="grid grid-cols-5 gap-1">
                  {VIEW_ORDER.map((view) => (
                    <button
                      key={view}
                      type="button"
                      onClick={() => orientView(view)}
                      className="rounded-lg border border-slate-800 bg-slate-900/90 px-1.5 py-1.5 text-center text-[10.5px] font-medium text-slate-200 transition hover:border-teal-500/50 hover:text-teal-200"
                    >
                      {fa ? VIEW_LABEL_FA[view] : VIEW_LABEL[view]}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={fitView}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-teal-500/35 bg-teal-500/12 px-2.5 py-1.5 text-[11px] font-medium text-teal-200 transition hover:border-teal-400"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>{fa ? "تنظیم کادر (F)" : "Fit Frame (F)"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => dollyView(DOLLY_OUT)}
                    aria-label={fa ? "کوچک‌نمایی" : "Zoom out"}
                    className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-300 transition hover:border-teal-500/50 hover:text-white"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => dollyView(DOLLY_IN)}
                    aria-label={fa ? "بزرگ‌نمایی" : "Zoom in"}
                    className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-300 transition hover:border-teal-500/50 hover:text-white"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                </div>

                {studying && (
                  <ToolToggleRow
                    active={wantedStudyViews}
                    onClick={() => setWantedStudyViews(!wantedStudyViews)}
                    icon={<Eye className="h-3.5 w-3.5" />}
                    label={fa ? "نمایش ۴ زاویه همزمان" : "4-Angle Split Views"}
                  />
                )}
              </>
            )}

            {section === "dissect" && (
              <div className="grid grid-cols-2 gap-1.5">
                <ToolToggleRow
                  active={isGlass}
                  onClick={glassBody}
                  icon={<Sparkles className="h-3.5 w-3.5" />}
                  label={fa ? "بدن شیشه‌ای" : "Glass Body"}
                />
                <ToolToggleRow
                  active={halfDissection !== "off"}
                  onClick={cycleHalfDissection}
                  icon={<Scissors className="h-3.5 w-3.5" />}
                  label={
                    halfDissection === "off"
                      ? fa
                        ? "نیمه‌تشریح"
                        : "Half Split"
                      : halfDissection === "right"
                        ? fa
                          ? "راست عمقی"
                          : "Right Deep"
                        : fa
                          ? "چپ عمقی"
                          : "Left Deep"
                  }
                />
                <ToolToggleRow
                  active={dissectionDepth > 0}
                  onClick={cycleDissectionDepth}
                  icon={<Layers className="h-3.5 w-3.5" />}
                  label={
                    dissectionDepth === 0
                      ? fa
                        ? "لایه‌برداری عمقی"
                        : "Peel Depth"
                      : fa
                        ? `عمق لایه ${dissectionDepth}`
                        : `Depth ${dissectionDepth}`
                  }
                />
                <ToolToggleRow
                  active={explode > 0}
                  onClick={cycleExplode}
                  icon={<Maximize2 className="h-3.5 w-3.5" />}
                  label={
                    explode > 0
                      ? fa
                        ? `انفجار ${Math.round(explode * 100)}٪`
                        : `Explode ${Math.round(explode * 100)}%`
                      : fa
                        ? "انفجار لایه‌ها"
                        : "Explode (X)"
                  }
                />
                <ToolToggleRow
                  active={scanEnabled}
                  onClick={toggleScan}
                  icon={<Scan className="h-3.5 w-3.5" />}
                  label={fa ? "اسکنر نوری" : "Light Scanner"}
                />
                <ToolToggleRow
                  active={false}
                  onClick={showAllSystems}
                  icon={<Eye className="h-3.5 w-3.5" />}
                  label={fa ? "همهٔ دستگاه‌ها" : "All Systems"}
                />
              </div>
            )}

            {section === "clinical" && (
              <div className="space-y-1.5">
                <ToolToggleRow
                  active={conductionVisible}
                  onClick={toggleConduction}
                  icon={<Zap className="h-3.5 w-3.5 text-amber-300" />}
                  label={fa ? "سیستم هدایت الکتریکی قلب" : "Cardiac Conduction"}
                />
                <ToolToggleRow
                  active={ecgLeadsVisible}
                  onClick={toggleEcgLeads}
                  icon={<Radio className="h-3.5 w-3.5 text-cyan-300" />}
                  label={fa ? "محور و لیدهای ۱۲گانه ECG" : "12-Lead ECG Vectors"}
                />
                <ToolToggleRow
                  active={clinicalProceduresVisible}
                  onClick={toggleClinicalProcedures}
                  icon={<Crosshair className="h-3.5 w-3.5 text-rose-300" />}
                  label={fa ? "نقاط پروسیجرهای اورژانس" : "Emergency Procedures"}
                />
                <ToolToggleRow
                  active={liverSegmentsMode}
                  onClick={toggleLiverSegmentsMode}
                  icon={<Layers className="h-3.5 w-3.5 text-teal-300" />}
                  label={fa ? "سگمان‌های کبد (Couinaud)" : "Couinaud Liver Segments"}
                />
                {selectedOrganIds.length === 1 &&
                  selectedOrganIds[0] &&
                  getPedicleDefinition(selectedOrganIds[0]) && (
                    <ToolToggleRow
                      active={false}
                      onClick={() => isolatePedicle(selectedOrganIds[0]!)}
                      icon={<GitBranch className="h-3.5 w-3.5 text-amber-300" />}
                      label={fa ? "ایزوله پدیکل عروقی-عصبی" : "Isolate Vascular Pedicle"}
                    />
                  )}
              </div>
            )}

            {section === "studio" && (
              <div className="space-y-2">
                <div>
                  <div className="mb-1 text-[10px] font-medium text-slate-400">
                    {fa ? "نورپردازی صحنه" : "Lighting"}
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {(
                      [
                        { id: "studio", fa: "طبیعی", en: "Natural" },
                        { id: "surgical", fa: "جراحی", en: "Surgical" },
                        { id: "radiology", fa: "کنتراست", en: "Contrast" },
                      ] as const
                    ).map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setLightingPreset(preset.id)}
                        className={`rounded-lg border px-2 py-1 text-[10.5px] font-medium transition ${
                          lightingPreset === preset.id
                            ? "border-teal-400/60 bg-teal-500/15 text-teal-200"
                            : "border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        {fa ? preset.fa : preset.en}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <ToolToggleRow
                    active={background === "light"}
                    onClick={() => setBackground(background === "dark" ? "light" : "dark")}
                    icon={<Sun className="h-3.5 w-3.5" />}
                    label={
                      background === "dark"
                        ? fa
                          ? "پس‌زمینه: تیره"
                          : "Bg: Dark"
                        : fa
                          ? "پس‌زمینه: روشن"
                          : "Bg: Light"
                    }
                  />
                  <ToolToggleRow
                    active={bodyTone !== "solid"}
                    onClick={cycleBodyTone}
                    icon={<Palette className="h-3.5 w-3.5" />}
                    label={
                      bodyTone === "carbon"
                        ? fa
                          ? "بافت: کربنی"
                          : "Tone: Carbon"
                        : bodyTone === "scan"
                          ? fa
                            ? "بافت: اسکن"
                            : "Tone: Scan"
                          : fa
                            ? "بافت: طبیعی"
                            : "Tone: Natural"
                    }
                  />
                  <ToolToggleRow
                    active={labelsVisible}
                    onClick={() => setLabelsVisible(!labelsVisible)}
                    icon={<Tag className="h-3.5 w-3.5" />}
                    label={fa ? "برچسب‌های سه‌بعدی" : "3D Pins"}
                  />
                  <ToolToggleRow
                    active={colourLegendOpen}
                    onClick={() => setColourLegendOpen(!colourLegendOpen)}
                    icon={<Palette className="h-3.5 w-3.5" />}
                    label={fa ? "راهنمای رنگ" : "Colour Key"}
                  />
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Single 40x40 Circular Scene Tools Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={fa ? "ابزارهای صحنه" : "Scene tools"}
        title={fa ? "ابزارهای صحنه، دوربین و تشریح" : "Scene, camera & dissection tools"}
        className={`pointer-events-auto relative flex h-10 w-10 items-center justify-center rounded-full border shadow-2xl backdrop-blur-2xl transition ${
          open
            ? "border-teal-400 bg-teal-500 text-slate-950 shadow-teal-500/20"
            : "border-slate-700/80 bg-slate-950/90 text-slate-200 hover:border-teal-400/60 hover:text-teal-200"
        }`}
      >
        <LayoutGrid className="h-4 w-4" />
        {hasActiveModifiers && !open && (
          <span
            aria-hidden="true"
            className="absolute -end-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-teal-400 ring-2 ring-slate-950"
          />
        )}
      </button>
    </div>
  );
}

function SectionTab({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex flex-col items-center gap-0.5 rounded-xl px-1.5 py-1.5 text-[10px] font-medium transition ${
        active
          ? "bg-teal-500/20 text-teal-200 ring-1 ring-teal-400/40"
          : "text-slate-400 hover:bg-slate-800/80 hover:text-slate-200"
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function ToolToggleRow({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex w-full items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-start text-[11px] font-medium transition ${
        active
          ? "border-teal-400/60 bg-teal-500/15 text-teal-200"
          : "border-slate-800 bg-slate-900/90 text-slate-300 hover:border-slate-700 hover:text-white"
      }`}
    >
      <span className="shrink-0">{icon}</span>
      <span className="truncate">{label}</span>
    </button>
  );
}
