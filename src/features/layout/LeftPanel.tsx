import { Suspense, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AnatomyTree } from "@/features/tree/AnatomyTree";
import { lazyWithRetry } from "@/lib/lazyWithRetry";
import { useInterfaceLanguage } from "@/stores/interfaceLanguage";
import { useNavigationStore, type LeftPanelTab } from "@/stores/navigationStore";
import { StorageNotice } from "./StorageNotice";

const LazyStatusWindow = lazyWithRetry(() =>
  import("@/features/help/StatusWindow").then((m) => ({ default: m.StatusWindow })),
);
const LazyClinicalAtlasHub = lazyWithRetry(() =>
  import("@/features/anatomy/ClinicalAtlasHub").then((m) => ({ default: m.ClinicalAtlasHub })),
);
const LazyDiseasePanel = lazyWithRetry(() =>
  import("@/features/diseases/DiseasePanel").then((m) => ({ default: m.DiseasePanel })),
);
const LazyStructureEducation = lazyWithRetry(() =>
  import("@/features/anatomy/StructureEducation").then((m) => ({ default: m.StructureEducation })),
);
const LazyHeartLearningPath = lazyWithRetry(() =>
  import("@/features/anatomy/HeartLearningPath").then((m) => ({ default: m.HeartLearningPath })),
);
const LazyAnatomyQuiz = lazyWithRetry(() =>
  import("@/features/anatomy/AnatomyQuiz").then((m) => ({ default: m.AnatomyQuiz })),
);
const LazyStudyPanel = lazyWithRetry(() =>
  import("@/features/study/StudyPanel").then((m) => ({ default: m.StudyPanel })),
);
const LazyUsagePanel = lazyWithRetry(() =>
  import("@/features/usage/UsagePanel").then((m) => ({ default: m.UsagePanel })),
);

const MODULE_HEADERS: Record<Exclude<LeftPanelTab, "atlas">, { fa: string; en: string }> = {
  diseases: { fa: "اطلس بیماری‌ها", en: "Disease Atlas" },
  surgical: { fa: "جراحی و فضاهای بالینی", en: "Surgical & Clinical Atlas" },
  education: { fa: "آموزش و آزمون کالبدشناسی", en: "Learn & Anatomy Quiz" },
  study: { fa: "دفترچه مطالعه و مرور", en: "Study Notebook" },
  usage: { fa: "آمار مصرف و سیستم", en: "Usage & Diagnostics" },
};

/**
 * Floating left card container.
 * In default "atlas" (Explore) mode, renders a compact auto-height Easy Anat-style
 * floating Systems & Layers card without duplicate headers, duplicate language toggles,
 * or 6-tab visual clutter. Secondary modules open cleanly via the top navigation bar.
 */
export function LeftPanel() {
  const currentTab = useNavigationStore((state) => state.leftPanelTab);
  const setCurrentTab = useNavigationStore((state) => state.setLeftPanelTab);
  const statusModalOpen = useNavigationStore((state) => state.statusModalOpen);
  const setStatusModalOpen = useNavigationStore((state) => state.setStatusModalOpen);

  const [isQuizActive, setIsQuizActive] = useState(false);
  const [visitedTabs, setVisitedTabs] = useState<Record<string, boolean>>({ [currentTab]: true });

  useEffect(() => {
    setVisitedTabs((prev) => (prev[currentTab] ? prev : { ...prev, [currentTab]: true }));
  }, [currentTab]);

  const isPersian = useInterfaceLanguage((state) => state.language === "fa");

  return (
    <div
      dir={isPersian ? "rtl" : "ltr"}
      className="flex max-h-full min-h-0 flex-1 flex-col bg-slate-950/90 backdrop-blur-2xl"
    >
      {/* Visible compact pill switcher on narrow mobile drawers (<640px); sr-only on desktop where Top Bar hosts navigation */}
      <nav
        aria-label={isPersian ? "بخش‌های پنل" : "Panel modules"}
        className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-slate-800/80 px-2.5 py-2 sm:sr-only"
      >
        {(
          [
            { id: "atlas", fa: "اطلس", en: "Atlas" },
            { id: "diseases", fa: "بیماری‌ها", en: "Diseases" },
            { id: "education", fa: "آموزش", en: "Learn" },
            { id: "surgical", fa: "جراحی", en: "Surgical" },
            { id: "study", fa: "مطالعه", en: "Study" },
            { id: "usage", fa: "مصرف", en: "Usage" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setCurrentTab(item.id)}
            className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
              currentTab === item.id
                ? "bg-teal-400 text-slate-950"
                : "bg-slate-900 text-slate-300"
            }`}
          >
            {isPersian ? item.fa : item.en}
          </button>
        ))}
      </nav>

      {/* Contextual Slim Header ONLY when viewing a secondary module (Diseases, Surgical, Quiz, Study, Usage) */}
      {currentTab !== "atlas" && (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-800/90 px-3 py-2.5">
          <button
            type="button"
            onClick={() => setCurrentTab("atlas")}
            className="flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-900/90 px-2.5 py-1 text-[11px] font-medium text-teal-300 transition hover:border-teal-400/60 hover:text-teal-200"
          >
            {isPersian ? <ArrowRight className="h-3 w-3" /> : <ArrowLeft className="h-3 w-3" />}
            <span>{isPersian ? "کاوش" : "Explore"}</span>
          </button>

          <span className="truncate text-xs font-semibold text-slate-100">
            {isPersian ? MODULE_HEADERS[currentTab].fa : MODULE_HEADERS[currentTab].en}
          </span>

          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("hoomaan:close-tree"))}
            aria-label={isPersian ? "بستن پنل" : "Close panel"}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {statusModalOpen && (
        <Suspense fallback={null}>
          <LazyStatusWindow onClose={() => setStatusModalOpen(false)} />
        </Suspense>
      )}

      <div className={`min-h-0 flex-1 overflow-hidden ${currentTab === "atlas" ? "flex flex-col" : "hidden"}`}>
        <AnatomyTree />
      </div>

      <div className={`min-h-0 flex-1 overflow-y-auto p-3 ${currentTab === "surgical" ? "" : "hidden"}`}>
        {visitedTabs.surgical && (
          <ErrorBoundary sectionFa="بخش جراحی و بالینی" sectionEn="Surgical & Clinical Hub">
            <Suspense fallback={null}>
              <LazyClinicalAtlasHub />
            </Suspense>
          </ErrorBoundary>
        )}
      </div>

      <div className={`min-h-0 flex-1 overflow-hidden ${currentTab === "diseases" ? "flex flex-col" : "hidden"}`}>
        {visitedTabs.diseases && (
          <ErrorBoundary sectionFa="اطلس بیماری‌ها" sectionEn="Disease Atlas">
            <Suspense fallback={null}>
              <LazyDiseasePanel />
            </Suspense>
          </ErrorBoundary>
        )}
      </div>

      <div className={`min-h-0 flex-1 overflow-y-auto ${currentTab === "education" ? "" : "hidden"}`}>
        {visitedTabs.education && (
          <ErrorBoundary sectionFa="بخش آموزش و آزمون" sectionEn="Education & Quiz">
            <Suspense fallback={null}>
              <div className="space-y-4 p-3.5">
                {!isQuizActive && <LazyStructureEducation />}
                <LazyHeartLearningPath />
                <LazyAnatomyQuiz onActiveChange={setIsQuizActive} />
              </div>
            </Suspense>
          </ErrorBoundary>
        )}
      </div>

      <div className={`min-h-0 flex-1 overflow-y-auto ${currentTab === "study" ? "" : "hidden"}`}>
        {visitedTabs.study && (
          <ErrorBoundary sectionFa="دفترچه مطالعه" sectionEn="Study Notebook">
            <Suspense fallback={null}>
              <LazyStudyPanel />
            </Suspense>
          </ErrorBoundary>
        )}
      </div>

      <div className={`min-h-0 flex-1 overflow-y-auto ${currentTab === "usage" ? "" : "hidden"}`}>
        {visitedTabs.usage && (
          <ErrorBoundary sectionFa="آمار مصرف" sectionEn="Usage Metrics">
            <Suspense fallback={null}>
              <LazyUsagePanel />
            </Suspense>
          </ErrorBoundary>
        )}
      </div>

      <StorageNotice />
    </div>
  );
}
