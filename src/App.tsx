import { Suspense, useEffect, useRef, useState } from "react";
import {
  Activity,
  BookOpen,
  Brain,
  ChevronDown,
  Cpu,
  GraduationCap,
  HelpCircle,
  Layers,
  LogOut,
  MessageSquare,
  Microscope,
  PanelLeft,
  Scissors,
} from "lucide-react";

import { BrandLogo } from "@/components/BrandLogo";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { LoginScreen } from "@/features/auth/LoginScreen";
import { ChatPanel } from "@/features/chat/ChatPanel";
import { ConfirmDialog } from "@/features/common/ConfirmDialog";
import { useFirstRun } from "@/features/help/useFirstRun";
import { IdleScreen } from "@/features/idle/IdleScreen";
import { useIdleScreen } from "@/features/idle/useIdleScreen";
import { LeftPanel } from "@/features/layout/LeftPanel";
import { ResizeHandle } from "@/features/layout/ResizeHandle";
import { CHAT_LIMITS, useLayout } from "@/features/layout/useLayout";
import { SplashScreen } from "@/features/splash/SplashScreen";
import { useSplash } from "@/features/splash/useSplash";
import { PrintSheet } from "@/features/study/PrintSheet";
import { AnatomyViewer } from "@/features/viewer/AnatomyViewer";
import { APP_VERSION_LABEL } from "@/lib/appVersion";
import { lazyWithRetry } from "@/lib/lazyWithRetry";
import { checkStorage, confirmStoragePersists } from "@/lib/localStore";
import { useBreathStore } from "@/stores/breathStore";
import { useChatStore } from "@/stores/chatStore";
import { useHeartStore } from "@/stores/heartStore";
import { useInterfaceLanguage } from "@/stores/interfaceLanguage";
import {
  useNavigationStore,
  type LeftPanelTab,
  type MicroAnatomyScene,
} from "@/stores/navigationStore";
import { startViewPersistence } from "@/stores/persistView";
import { usePhysiologyStore } from "@/stores/physiologyStore";
import { GLASS_OPACITY, useSceneStore } from "@/stores/sceneStore";
import { useSessionAuth } from "@/stores/sessionAuth";
import { useStudyStore } from "@/stores/studyStore";

const LazyMemoryLab = lazyWithRetry(() => import("@/features/memory/MemoryLab"));
const LazyGuideOverlay = lazyWithRetry(() =>
  import("@/features/help/GuideOverlay").then((m) => ({ default: m.GuideOverlay })),
);
const LazyMicroAnatomy3DModal = lazyWithRetry(() =>
  import("@/features/anatomy/MicroAnatomy3DModal").then((m) => ({
    default: m.MicroAnatomy3DModal,
  })),
);

/**
 * Root canvas-first application shell inspired by Easy Anat's clean floating-pill
 * progressive-disclosure architecture, styled strictly in HOOMAAN's dark slate & teal palette.
 */
export default function App() {
  const { layout, setChatWidth, toggleTree, toggleChat } = useLayout();
  const { firstRun, markSeen } = useFirstRun();
  const [isGuideOpen, setIsGuideOpen] = useState(firstRun);
  const [isMemoryLabOpen, setIsMemoryLabOpen] = useState(false);
  const [isCompactViewport, setIsCompactViewport] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(max-width: 1023px)").matches
      : false,
  );

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mql = window.matchMedia("(max-width: 1023px)");
    const onChange = (e: MediaQueryListEvent) => setIsCompactViewport(e.matches);
    setIsCompactViewport(mql.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  const leftPanelTab = useNavigationStore((s) => s.leftPanelTab);
  const microAnatomyScene = useNavigationStore((s) => s.microAnatomyScene);
  const setMicroAnatomyScene = useNavigationStore((s) => s.setMicroAnatomyScene);

  const isManifestLoaded = useSceneStore((s) => s.manifest !== null);
  const splashState = useSplash(isManifestLoaded);

  const isAuthenticated = useSessionAuth((s) => s.authenticated);
  const currentUserName = useSessionAuth((s) => s.userName);
  const triggerSignOut = useSessionAuth((s) => s.signOut);
  const fa = useInterfaceLanguage((s) => s.language === "fa");

  useEffect(startViewPersistence, []);
  useEffect(checkStorage, []);

  const journalStats = useStudyStore((s) => s.stats);
  useEffect(() => {
    if (!journalStats) return;
    confirmStoragePersists(journalStats.sessions + journalStats.notes + journalStats.cases > 0);
  }, [journalStats]);

  const isGeneratingResponse = useChatStore((s) => s.pendingRequestId !== null);
  const screensaver = useIdleScreen({
    armed:
      isManifestLoaded &&
      !splashState.visible &&
      isAuthenticated &&
      !isGeneratingResponse &&
      !isMemoryLabOpen,
  });

  const handleGuideClose = () => {
    setIsGuideOpen(false);
    markSeen();
  };

  const hasOpenMobileDrawer =
    isCompactViewport && (!layout.treeCollapsed || !layout.chatCollapsed);

  const closeMobileDrawers = () => {
    window.dispatchEvent(new CustomEvent("hoomaan:close-tree"));
    window.dispatchEvent(new CustomEvent("hoomaan:close-chat"));
  };

  const isExploreCardMode = leftPanelTab === "atlas";

  return (
    <div dir="ltr" className="relative flex h-[100dvh] w-full overflow-hidden bg-[#070d12] text-slate-200">
      {splashState.visible && <SplashScreen leaving={splashState.leaving} />}
      {!splashState.visible && !isAuthenticated && <LoginScreen />}
      {screensaver.showing && <IdleScreen onDismiss={screensaver.dismiss} />}

      {isMemoryLabOpen && (
        <ErrorBoundary sectionFa="آزمایشگاه حافظه" sectionEn="Memory Lab">
          <Suspense fallback={<div className="fixed inset-0 z-[60] bg-[#010408]" />}>
            <LazyMemoryLab onClose={() => setIsMemoryLabOpen(false)} />
          </Suspense>
        </ErrorBoundary>
      )}

      <PrintSheet />
      <ConfirmDialog />
      {microAnatomyScene && (
        <ErrorBoundary sectionFa="میکروآناتومی سه‌بعدی" sectionEn="3D Micro-Anatomy">
          <Suspense fallback={null}>
            <LazyMicroAnatomy3DModal
              initialScene={microAnatomyScene}
              onClose={() => setMicroAnatomyScene(null)}
            />
          </Suspense>
        </ErrorBoundary>
      )}

      {/* Floating 3-Zone Glass Top Bar (placed first in DOM for clean focus & accessibility order) */}
      <TopNavigationHeader
        isTreeCollapsed={layout.treeCollapsed}
        isChatCollapsed={layout.chatCollapsed}
        userAccountLabel={currentUserName}
        onToggleTree={toggleTree}
        onToggleChat={toggleChat}
        onLaunchGuide={() => setIsGuideOpen(true)}
        onLaunchMemory={() => setIsMemoryLabOpen(true)}
        onSignOut={triggerSignOut}
      />

      {/* Full-Bleed 100vw x 100vh 3D Anatomical Canvas */}
      <main className="relative h-full w-full flex-1 overflow-hidden bg-[#070d12]">
        <ErrorBoundary sectionFa="نمای سه‌بعدی کالبد" sectionEn="3D Anatomy Viewport" isWebGlViewport>
          <AnatomyViewer paused={isMemoryLabOpen} />
        </ErrorBoundary>

        {isGuideOpen && isAuthenticated && (
          <ErrorBoundary sectionFa="راهنمای هومان" sectionEn="HOOMAAN Guide">
            <Suspense fallback={null}>
              <LazyGuideOverlay onClose={handleGuideClose} />
            </Suspense>
          </ErrorBoundary>
        )}
      </main>

      {hasOpenMobileDrawer && (
        <div
          aria-hidden="true"
          onClick={closeMobileDrawers}
          className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Compact Restore Pill when Left Floating Systems Card is Collapsed on Desktop */}
      {layout.treeCollapsed && !isCompactViewport && (
        <button
          type="button"
          onClick={toggleTree}
          className="fixed start-3 top-14 z-30 flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-950/90 px-3 py-1.5 text-xs font-medium text-slate-200 shadow-2xl backdrop-blur-2xl transition hover:border-teal-400/60 hover:text-teal-200"
        >
          <Layers className="h-3.5 w-3.5 text-teal-400" />
          <span>{fa ? "دستگاه‌ها" : "Systems"}</span>
        </button>
      )}

      {/* Floating Left Card: Auto-height compact card in Explore mode, taller drawer for secondary modules */}
      <aside
        hidden={layout.treeCollapsed}
        inert={layout.treeCollapsed}
        className={
          isExploreCardMode
            ? "fixed start-3 top-14 z-40 flex max-h-[calc(100dvh-4.5rem)] min-h-0 w-[min(88vw,284px)] flex-col overflow-hidden rounded-2xl border border-slate-700/70 bg-slate-950/90 shadow-2xl backdrop-blur-2xl ring-1 ring-white/8"
            : "fixed start-3 top-14 bottom-3 z-40 flex min-h-0 w-[min(90vw,356px)] flex-col overflow-hidden rounded-2xl border border-slate-700/70 bg-slate-950/92 shadow-2xl backdrop-blur-2xl ring-1 ring-white/8"
        }
      >
        <ErrorBoundary sectionFa="پنل اطلس و ابزارها" sectionEn="Atlas Card">
          <LeftPanel />
        </ErrorBoundary>
      </aside>

      {/* Floating Right AI Clinical Assistant Drawer (closed by default, kept mounted via hidden+inert) */}
      <aside
        hidden={layout.chatCollapsed}
        inert={layout.chatCollapsed}
        className="fixed end-3 top-14 bottom-3 z-40 flex min-h-0 flex-row overflow-hidden rounded-2xl border border-slate-700/70 bg-slate-950/92 shadow-2xl backdrop-blur-2xl ring-1 ring-white/10"
        style={
          isCompactViewport
            ? { width: "min(92vw, 400px)" }
            : { width: layout.chatWidth }
        }
      >
        {!isCompactViewport && !layout.chatCollapsed && (
          <ResizeHandle
            width={layout.chatWidth}
            onResize={setChatWidth}
            side="right"
            min={CHAT_LIMITS.min}
            max={CHAT_LIMITS.max}
            defaultWidth={CHAT_LIMITS.default}
            label="Resize the assistant panel"
          />
        )}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <ErrorBoundary sectionFa="دستیار هوشمند" sectionEn="Clinical Assistant">
            <ChatPanel />
          </ErrorBoundary>
        </div>
      </aside>
    </div>
  );
}

interface TopNavigationHeaderProps {
  isTreeCollapsed: boolean;
  isChatCollapsed: boolean;
  userAccountLabel: string;
  onToggleTree: () => void;
  onToggleChat: () => void;
  onLaunchGuide: () => void;
  onLaunchMemory: () => void;
  onSignOut: () => void;
}

const MICRO_SCENES: readonly { id: MicroAnatomyScene; fa: string; en: string }[] = [
  { id: "nephron", fa: "نفرون کلیه", en: "Nephron" },
  { id: "hepatic_lobule", fa: "لوبول کبدی", en: "Hepatic Lobule" },
  { id: "alveolus", fa: "آلوئول ریه", en: "Alveolus" },
  { id: "dental", fa: "ساختار دندان", en: "Tooth" },
];

function TopNavigationHeader({
  isTreeCollapsed,
  isChatCollapsed,
  userAccountLabel,
  onToggleTree,
  onToggleChat,
  onLaunchGuide,
  onLaunchMemory,
  onSignOut,
}: TopNavigationHeaderProps) {
  const fa = useInterfaceLanguage((s) => s.language === "fa");
  const updateLocale = useInterfaceLanguage((s) => s.setLanguage);

  const leftPanelTab = useNavigationStore((s) => s.leftPanelTab);
  const setLeftPanelTab = useNavigationStore((s) => s.setLeftPanelTab);
  const setMicroAnatomyScene = useNavigationStore((s) => s.setMicroAnatomyScene);
  const setStatusModalOpen = useNavigationStore((s) => s.setStatusModalOpen);
  const registeredNotesCount = useStudyStore((s) => s.stats?.notes ?? 0);

  const crossSection = useSceneStore((s) => s.crossSection);
  const applyCommand = useSceneStore((s) => s.applyCommand);
  const manifest = useSceneStore((s) => s.manifest);
  const systemOpacity = useSceneStore((s) => s.systemOpacity);
  const glassBody = useSceneStore((s) => s.glassBody);

  const physioActive = usePhysiologyStore((s) => s.active);
  const setPhysioActive = usePhysiologyStore((s) => s.setActive);
  const heartEnabled = useHeartStore((s) => s.enabled);
  const toggleHeart = useHeartStore((s) => s.toggle);
  const breathEnabled = useBreathStore((s) => s.enabled);
  const toggleBreath = useBreathStore((s) => s.toggle);

  const [otherMenuOpen, setOtherMenuOpen] = useState(false);
  const otherMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!otherMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (otherMenuRef.current && !otherMenuRef.current.contains(e.target as Node)) {
        setOtherMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOtherMenuOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [otherMenuOpen]);

  const isSliceMode = crossSection !== null;
  const isGlass =
    (manifest?.systems.length ?? 0) > 0 &&
    (manifest?.systems ?? []).every((entry) => systemOpacity[entry.system] === GLASS_OPACITY);

  const openModuleInLeftCard = (tab: LeftPanelTab) => {
    setLeftPanelTab(tab);
    setOtherMenuOpen(false);
    window.dispatchEvent(new CustomEvent("hoomaan:ensure-tree-open"));
  };

  const handleTogglePhysio = () => {
    setOtherMenuOpen(false);
    if (!physioActive) {
      setPhysioActive(true);
      if (!isGlass) glassBody();
      if (!heartEnabled) toggleHeart();
      if (!breathEnabled) toggleBreath();
    } else {
      setPhysioActive(false);
      if (heartEnabled) toggleHeart();
      if (breathEnabled) toggleBreath();
    }
  };

  const isSecondaryTabActive =
    leftPanelTab === "surgical" ||
    leftPanelTab === "education" ||
    leftPanelTab === "study" ||
    leftPanelTab === "usage";

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-40 flex items-center justify-between gap-1.5 px-2 py-2 sm:gap-2 sm:px-3 sm:py-2.5">
      {/* Zone 1 (Top-Left): Brand Identity + Compact Panel Toggle */}
      <div className="pointer-events-auto flex shrink-0 items-center gap-1 rounded-full border border-slate-800/80 bg-slate-950/85 px-1.5 py-1 shadow-xl backdrop-blur-2xl ring-1 ring-white/5 sm:gap-1.5 sm:px-2.5">
        <button
          type="button"
          onClick={onToggleTree}
          aria-pressed={!isTreeCollapsed}
          title={
            isTreeCollapsed
              ? fa
                ? "نمایش پنل آناتومی"
                : "Show the anatomy panel"
              : fa
                ? "پنهان کردن پنل آناتومی"
                : "Hide the anatomy panel"
          }
          className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
            !isTreeCollapsed
              ? "bg-teal-500/20 text-teal-300"
              : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
          }`}
        >
          <PanelLeft className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => openModuleInLeftCard("atlas")}
          className="flex items-center gap-1.5 pe-1.5"
          title={fa ? "بازگشت به نمای کاوش هومان" : "HOOMAAN — Explore view"}
        >
          <BrandLogo variant="mark-dark" className="h-5 w-auto shrink-0" decorative />
          <span
            className="hidden text-[11.5px] font-bold tracking-[0.18em] text-teal-200 sm:inline"
            dir="ltr"
          >
            HOOMAAN
          </span>
        </button>
      </div>

      {/* Zone 2 (Top-Center): 3D View | Slice View Segmented Pill */}
      <div
        dir={fa ? "rtl" : "ltr"}
        role="group"
        aria-label={fa ? "حالت نمایش سه‌بعدی یا برش" : "Viewport mode"}
        className="pointer-events-auto flex shrink-0 items-center gap-0.5 rounded-full border border-slate-700/75 bg-slate-950/88 p-1 shadow-2xl backdrop-blur-2xl ring-1 ring-white/5"
      >
        <button
          type="button"
          aria-pressed={!isSliceMode}
          onClick={() => {
            if (isSliceMode) {
              useSceneStore.setState({ crossSection: null });
            }
          }}
          className={`rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition sm:px-3 sm:text-[11.5px] ${
            !isSliceMode
              ? "bg-teal-400 text-slate-950 shadow-sm"
              : "text-slate-300 hover:text-white"
          }`}
        >
          <span className="hidden sm:inline">{fa ? "نمای سه‌بعدی" : "3D view"}</span>
          <span className="sm:hidden">{fa ? "سه‌بعدی" : "3D"}</span>
        </button>
        <button
          type="button"
          aria-pressed={isSliceMode}
          onClick={() => {
            if (!isSliceMode) {
              applyCommand({
                action: "set_cross_section",
                plane: "axial",
                position: 0,
              });
            }
          }}
          className={`rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition sm:px-3 sm:text-[11.5px] ${
            isSliceMode
              ? "bg-teal-400 text-slate-950 shadow-sm"
              : "text-slate-300 hover:text-white"
          }`}
        >
          <span className="hidden sm:inline">{fa ? "برش مقطعی" : "Slice view"}</span>
          <span className="sm:hidden">{fa ? "برش" : "Slice"}</span>
        </button>
      </div>

      {/* Zone 3 (Top-Right): Mode Navigation Pill + Compact Circular Utility Controls */}
      <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
        <nav
          dir={fa ? "rtl" : "ltr"}
          aria-label={fa ? "منوی اصلی هومان" : "Main workspace modes"}
          className="relative flex items-center gap-0.5 rounded-full border border-slate-700/75 bg-slate-950/88 p-1 shadow-2xl backdrop-blur-2xl ring-1 ring-white/5"
        >
          <div className="hidden items-center gap-0.5 sm:flex">
            <TopModeButton
              active={leftPanelTab === "atlas" && !isTreeCollapsed}
              onClick={() => openModuleInLeftCard("atlas")}
            >
              {fa ? "کاوش" : "Explore"}
            </TopModeButton>

            <TopModeButton active={physioActive} onClick={handleTogglePhysio}>
              <span className="inline-flex items-center gap-1">
                {heartEnabled && (
                  <Activity className="h-3 w-3 animate-pulse text-rose-400" />
                )}
                <span>{fa ? "فیزیولوژی" : "Physiology"}</span>
              </span>
            </TopModeButton>

            <TopModeButton
              active={leftPanelTab === "diseases" && !isTreeCollapsed}
              onClick={() => openModuleInLeftCard("diseases")}
            >
              {fa ? "بیماری‌ها" : "Diseases"}
            </TopModeButton>
          </div>

          {/* Easy Anat-style "Other ▾" Rich Progressive-Disclosure Dropdown */}
          <div ref={otherMenuRef} className="relative">
            <button
              type="button"
              aria-expanded={otherMenuOpen}
              onClick={() => setOtherMenuOpen((prev) => !prev)}
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-medium transition ${
                otherMenuOpen || isSecondaryTabActive
                  ? "bg-slate-800 text-teal-200 ring-1 ring-teal-400/40"
                  : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
              }`}
            >
              <span className="hidden sm:inline">{fa ? "سایر" : "Other"}</span>
              <span className="sm:hidden">{fa ? "منو" : "Menu"}</span>
              <ChevronDown
                className={`h-3 w-3 transition-transform ${otherMenuOpen ? "rotate-180" : ""}`}
              />
            </button>

            {otherMenuOpen && (
              <div
                dir={fa ? "rtl" : "ltr"}
                className="fixed right-3 top-14 w-[min(92vw,420px)] rounded-2xl border border-slate-700/80 bg-slate-950/96 p-2.5 shadow-2xl backdrop-blur-2xl ring-1 ring-white/10"
              >
                {/* Mobile-only quick bar for Explore, Diseases, Language, Guide & Sign-out */}
                <div className="mb-2 flex flex-wrap items-center justify-between gap-1 border-b border-slate-800/80 pb-2 sm:hidden">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openModuleInLeftCard("atlas")}
                      className="rounded-full border border-teal-500/40 bg-teal-500/15 px-2.5 py-1 text-[11px] font-medium text-teal-200"
                    >
                      {fa ? "کاوش" : "Explore"}
                    </button>
                    <button
                      type="button"
                      onClick={() => openModuleInLeftCard("diseases")}
                      className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-200"
                    >
                      {fa ? "بیماری‌ها" : "Diseases"}
                    </button>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => updateLocale(fa ? "en" : "fa")}
                      className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-[10.5px] font-semibold text-slate-200"
                    >
                      {fa ? "EN" : "FA"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOtherMenuOpen(false);
                        onLaunchGuide();
                      }}
                      className="rounded-full border border-slate-700 bg-slate-900 px-2 py-1 text-[10.5px] text-slate-300"
                    >
                      ?
                    </button>
                    <button
                      type="button"
                      onClick={onSignOut}
                      className="rounded-full border border-slate-700 bg-slate-900 px-2 py-1 text-[10.5px] text-slate-400"
                    >
                      {fa ? "خروج" : "Out"}
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  <OtherMenuCard
                    icon={<GraduationCap className="h-4 w-4 text-teal-300" />}
                    title={fa ? "آزمون و آموزش" : "Quiz & Learn"}
                    subtitle={
                      fa
                        ? "آزمون تعاملی، درس‌نامه قلب و راهنمای اعضا"
                        : "Interactive anatomy quiz & guided lessons"
                    }
                    active={leftPanelTab === "education"}
                    onClick={() => openModuleInLeftCard("education")}
                  />

                  <OtherMenuCard
                    icon={<Scissors className="h-4 w-4 text-cyan-300" />}
                    title={fa ? "جراحی و بالینی" : "Surgical & Clinical"}
                    subtitle={
                      fa
                        ? "فضاهای تشریحی، لندمارک‌ها و بیومکانیک"
                        : "Surgical spaces, landmarks & biomechanics"
                    }
                    active={leftPanelTab === "surgical"}
                    onClick={() => openModuleInLeftCard("surgical")}
                  />

                  <OtherMenuCard
                    icon={<BookOpen className="h-4 w-4 text-teal-300" />}
                    title={fa ? "دفترچه مطالعه" : "Study Notebook"}
                    badge={registeredNotesCount > 0 ? String(registeredNotesCount) : undefined}
                    subtitle={
                      fa
                        ? "یادداشت‌ها، مرور فاصله‌دار و برگه چاپ"
                        : "Saved notes, flashcards & print sheets"
                    }
                    active={leftPanelTab === "study"}
                    onClick={() => openModuleInLeftCard("study")}
                  />

                  <OtherMenuCard
                    icon={<Brain className="h-4 w-4 text-cyan-300" />}
                    title={fa ? "آزمایشگاه حافظه" : "Memory Lab"}
                    subtitle={
                      fa
                        ? "نقشهٔ فضایی حافظه و مرور پرونده‌ها"
                        : "Spatial memory map of your study sessions"
                    }
                    onClick={() => {
                      setOtherMenuOpen(false);
                      onLaunchMemory();
                    }}
                  />

                  <OtherMenuCard
                    icon={<Microscope className="h-4 w-4 text-teal-300" />}
                    title={fa ? "میکروآناتومی سه‌بعدی" : "3D Micro-Anatomy"}
                    subtitle={
                      fa
                        ? "نفرون کلیه، لوبول کبدی، آلوئول ریه و دندان"
                        : "Nephron, hepatic lobule, alveolus & dental 3D"
                    }
                    onClick={() => {
                      setOtherMenuOpen(false);
                      setMicroAnatomyScene("nephron");
                    }}
                  />

                  <OtherMenuCard
                    icon={<Cpu className="h-4 w-4 text-slate-300" />}
                    title={fa ? "مصرف و وضعیت سیستم" : "Usage & System"}
                    badge={APP_VERSION_LABEL}
                    subtitle={
                      fa
                        ? "پایش توکن‌های هوش مصنوعی و گزارش فنی"
                        : "AI token metering & diagnostic logs"
                    }
                    active={leftPanelTab === "usage"}
                    onClick={() => openModuleInLeftCard("usage")}
                  />
                </div>

                {/* Quick 3D Micro-Anatomy Strip inside "Other" */}
                <div className="mt-2 border-t border-slate-800/80 pt-2">
                  <div className="mb-1.5 flex items-center justify-between px-1">
                    <span className="flex items-center gap-1.5 text-[10.5px] font-semibold text-teal-300">
                      <Microscope className="h-3.5 w-3.5" />
                      <span>{fa ? "میکروآناتومی سه‌بعدی" : "3D Micro-Anatomy"}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setOtherMenuOpen(false);
                        setStatusModalOpen(true);
                        window.dispatchEvent(new CustomEvent("hoomaan:ensure-tree-open"));
                      }}
                      className="text-[10px] font-mono text-slate-500 hover:text-teal-300"
                    >
                      {APP_VERSION_LABEL}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {MICRO_SCENES.map((scene) => (
                      <button
                        key={scene.id}
                        type="button"
                        onClick={() => {
                          setOtherMenuOpen(false);
                          setMicroAnatomyScene(scene.id);
                        }}
                        className="rounded-full border border-slate-800 bg-slate-900/90 px-2.5 py-1 text-[10.5px] font-medium text-slate-300 transition hover:border-teal-500/50 hover:text-teal-200"
                      >
                        {fa ? scene.fa : scene.en}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Floating AI Clinical Assistant Toggle Pill */}
          <button
            type="button"
            onClick={onToggleChat}
            aria-pressed={!isChatCollapsed}
            title={
              isChatCollapsed
                ? fa
                  ? "نمایش دستیار"
                  : "Show the assistant"
                : fa
                  ? "پنهان کردن دستیار"
                  : "Hide the assistant"
            }
            className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-semibold transition ${
              !isChatCollapsed
                ? "bg-teal-400 text-slate-950 shadow-sm"
                : "border border-teal-500/35 bg-teal-500/12 text-teal-200 hover:border-teal-400 hover:bg-teal-500/20"
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span className="hidden md:inline">{fa ? "دستیار" : "Assistant"}</span>
          </button>
        </nav>

        {/* Single Unified Language Pill + Compact Circular Guide & Sign-Out Buttons */}
        <div className="hidden items-center gap-1 sm:flex">
          <button
            type="button"
            onClick={() => updateLocale(fa ? "en" : "fa")}
            aria-label={fa ? "تغییر زبان به انگلیسی" : "Switch language to Persian"}
            title={fa ? "Switch to English" : "تغییر زبان به فارسی"}
            className="flex h-9 items-center justify-center rounded-full border border-slate-700/80 bg-slate-950/88 px-3 text-[11px] font-semibold text-slate-200 shadow-xl backdrop-blur-2xl transition hover:border-teal-400/60 hover:text-teal-200"
          >
            {fa ? "FA" : "EN"}
          </button>

          <button
            type="button"
            onClick={onLaunchGuide}
            aria-label={fa ? "راهنمای کاربری هومان" : "How HOOMAAN works"}
            title={
              fa
                ? "راهنمای هومان (صرفاً آموزشی؛ ابزار تشخیص و درمان پزشکی نیست)"
                : "HOOMAAN Guide (Educational use only — not a medical device)"
            }
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-700/80 bg-slate-950/88 text-slate-300 shadow-xl backdrop-blur-2xl transition hover:border-teal-400/60 hover:text-teal-200"
          >
            <HelpCircle className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onSignOut}
            aria-label={fa ? "خروج از حساب" : "Sign out"}
            title={
              userAccountLabel
                ? `${userAccountLabel} — ${fa ? "خروج از حساب" : "Sign out"}`
                : fa
                  ? "خروج"
                  : "Sign out"
            }
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-700/80 bg-slate-950/88 text-slate-400 shadow-xl backdrop-blur-2xl transition hover:border-amber-500/60 hover:text-amber-300"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}

function TopModeButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full px-2.5 py-1 text-[11.5px] font-medium transition sm:px-3 ${
        active
          ? "bg-slate-800 text-teal-200 ring-1 ring-teal-400/45"
          : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

function OtherMenuCard({
  icon,
  title,
  subtitle,
  badge,
  active = false,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  badge?: string | undefined;
  active?: boolean | undefined;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col items-start gap-1 rounded-xl border p-2.5 text-start transition ${
        active
          ? "border-teal-400/60 bg-teal-500/15"
          : "border-slate-800/90 bg-slate-900/70 hover:border-teal-500/40 hover:bg-slate-900"
      }`}
    >
      <div className="flex w-full items-center justify-between gap-1.5">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-100">
          {icon}
          <span>{title}</span>
        </span>
        {badge && (
          <span className="rounded-full bg-teal-500/20 px-1.5 py-0.2 text-[9.5px] font-medium text-teal-300 ring-1 ring-teal-500/30">
            {badge}
          </span>
        )}
      </div>
      <span className="line-clamp-2 text-[10.5px] leading-snug text-slate-400">{subtitle}</span>
    </button>
  );
}
