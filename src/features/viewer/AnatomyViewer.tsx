import { AdaptiveDpr, AdaptiveEvents } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";

import { loadManifest } from "@/lib/manifest";
import type { AnatomyManifest } from "@/lib/schemas";
import { useInterfaceLanguage } from "@/stores/interfaceLanguage";
import { useNavigationStore } from "@/stores/navigationStore";
import { usePhysiologyStore } from "@/stores/physiologyStore";
import { useScanStore } from "@/stores/scanStore";
import { organLabel, organSubtitle, useSceneStore } from "@/stores/sceneStore";
import { useStudyViewsStore } from "@/stores/studyViewsStore";
import { readStoredView, sanitiseViewPreferences } from "@/stores/viewPreferences";

import { AnatomyScene } from "./AnatomyScene";
import { AxialView } from "./AxialView";
import { backgroundTheme } from "./background";
import { BreathControls } from "./BreathControls";
import { ColourLegend } from "./ColourLegend";
import { consumeClickReport, consumeDepthStackReport } from "./depthStack";
import { DepthProbe } from "./DepthProbe";
import {
  beginPress,
  DRAG_SLOP,
  pressTravelled,
  trackPress as beginTrack,
} from "./dragGuard";
import { ExplodeBar } from "./ExplodeBar";
import { HeartControls } from "./HeartControls";
import { IlluminationBar } from "./IlluminationBar";
import { IsolationBar } from "./IsolationBar";
import { FULL_CANVAS, LabelOverlay } from "./LabelOverlay";
import { LassoSelect } from "./LassoSelect";
import { PathwayBar } from "./PathwayBar";
import { RenderProbe, RenderStatsPanel } from "./RenderStats";
import { ScanControls } from "./ScanControls";
import { ScanReadout } from "./ScanReadout";
import { SceneContextBar } from "./SceneContextBar";
import { SceneToolsPopover } from "./SceneToolsPopover";
import { SelectionBar } from "./SelectionBar";
import { SliceViewOverlay } from "./SliceViewOverlay";
import { StructureMenu, type MenuTarget } from "./StructureMenu";
import { domRect, mainRect } from "./studyLayout";
import { PointerRouting, StudyViews } from "./StudyViews";
import { ClosedViews, StudyViewsFrame } from "./StudyViewsFrame";
import { useCaseMarks } from "./useCaseMarks";

/**
 * HOOMAAN Canvas-First 3D Anatomy Viewer Container.
 * Adopts Easy Anat's clean progressive-disclosure viewport architecture:
 * full-bleed 3D WebGL canvas, contextual top Scene Layer Bar, Slice View overlay,
 * conditional physiology/scanner/selection cards, subtle bottom gesture hint,
 * and a single 40x40 bottom-right Scene Tools button.
 */

function HoverLabel() {
  const hoveredOrganId = useSceneStore((s) => s.hoveredOrganId);
  const selectedOrganIds = useSceneStore((s) => s.selectedOrganIds);
  const organs = useSceneStore((s) => s.organs);
  const organ = hoveredOrganId ? organs[hoveredOrganId] : undefined;
  if (!organ) return null;
  if (selectedOrganIds.length > 0 && selectedOrganIds[selectedOrganIds.length - 1] === hoveredOrganId) {
    return null;
  }

  return (
    <div className="pointer-events-none absolute bottom-4 left-1/2 z-20 max-w-[70%] -translate-x-1/2 rounded-2xl border border-teal-500/35 bg-slate-950/92 px-4 py-2 text-center shadow-2xl backdrop-blur-2xl ring-1 ring-white/10">
      {organ.path.length > 0 && (
        <div className="truncate text-[10px] text-teal-300/80">
          {organ.path.join(" › ")}
        </div>
      )}
      <div className="text-sm font-semibold text-slate-100">{organLabel(organ)}</div>
      <div className="text-xs italic text-slate-400">{organSubtitle(organ)}</div>
    </div>
  );
}

function BottomGestureHint() {
  const fa = useInterfaceLanguage((s) => s.language === "fa");
  const hoveredOrganId = useSceneStore((s) => s.hoveredOrganId);
  const selectedCount = useSceneStore((s) => s.selectedOrganIds.length);
  const isSliceMode = useSceneStore((s) => s.crossSection !== null);

  if (hoveredOrganId || selectedCount > 0) return null;

  return (
    <div
      dir={fa ? "rtl" : "ltr"}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-4 z-10 hidden select-none justify-center sm:flex"
    >
      <div className="flex items-center gap-3 text-[11px] text-slate-400/80">
        {isSliceMode ? (
          <>
            <span>
              <kbd className="rounded border border-slate-700/70 bg-slate-900/80 px-1.5 py-0.5 text-[10px] text-slate-300">
                {fa ? "کلیک" : "click"}
              </kbd>{" "}
              {fa ? "انتخاب ساختار" : "name a structure"}
            </span>
            <span className="text-slate-600">·</span>
            <span>
              <kbd className="rounded border border-slate-700/70 bg-slate-900/80 px-1.5 py-0.5 text-[10px] text-slate-300">
                ↑ ↓
              </kbd>{" "}
              {fa ? "تغییر مقطع" : "move slice"}
            </span>
            <span className="text-slate-600">·</span>
            <span>
              <kbd className="rounded border border-slate-700/70 bg-slate-900/80 px-1.5 py-0.5 text-[10px] text-slate-300">
                {fa ? "کشیدن" : "drag"}
              </kbd>{" "}
              {fa ? "چرخش" : "rotate"}
            </span>
          </>
        ) : (
          <>
            <span>
              <strong className="font-medium text-slate-300">{fa ? "کشیدن" : "drag"}</strong>{" "}
              {fa ? "چرخش" : "rotate"}
            </span>
            <span className="text-slate-600">·</span>
            <span>
              <strong className="font-medium text-slate-300">{fa ? "اسکرول" : "scroll"}</strong>{" "}
              {fa ? "بزرگ‌نمایی" : "zoom"}
            </span>
            <span className="text-slate-600">·</span>
            <span>
              <strong className="font-medium text-slate-300">
                {fa ? "کلیک راست" : "right-click"}
              </strong>{" "}
              {fa ? "جابه‌جایی" : "pan"}
            </span>
          </>
        )}
      </div>
    </div>
  );
}

function ViewerFallback({ message }: { message: string }) {
  return (
    <div className="flex h-full items-center justify-center">
      <p className="max-w-md text-center text-sm text-slate-400">{message}</p>
    </div>
  );
}

const DEFAULT_INITIAL_MODEL = "male";

export function AnatomyViewer({ paused = false }: { paused?: boolean } = {}) {
  const setManifest = useSceneStore((s) => s.setManifest);
  const genderModel = useSceneStore((s) => s.genderModel);
  const background = useSceneStore((s) => s.background);
  const restoreView = useSceneStore((s) => s.restoreView);

  const isolatedOrganIds = useSceneStore((s) => s.isolatedOrganIds);
  const studyViewsWanted = useStudyViewsStore((s) => s.wanted);
  const activeViews = useStudyViewsStore((s) => s.active);
  const isMultiViewSplit = studyViewsWanted && (isolatedOrganIds?.length ?? 0) > 0;
  const physiologyActive = usePhysiologyStore((s) => s.active);
  const scanEnabled = useScanStore((s) => s.enabled);
  const colourLegendOpen = useNavigationStore((s) => s.colourLegendOpen);

  const [manifest, setLocalManifest] = useState<AnatomyManifest | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeMenu, setActiveMenu] = useState<MenuTarget | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const pointerStartLoc = useRef<{ x: number; y: number } | null>(null);
  const clearDepthStack = useSceneStore((s) => s.clearDepthStack);
  const selectFromViewport = useSceneStore((s) => s.selectFromViewport);

  useCaseMarks();

  const handleOpenContextMenu = useCallback((organId: string, x: number, y: number) => {
    const origin = pointerStartLoc.current;
    if (origin && Math.hypot(x - origin.x, y - origin.y) > DRAG_SLOP) return;

    const rect = containerRef.current?.getBoundingClientRect();
    setActiveMenu({ organId, x: x - (rect?.left ?? 0), y: y - (rect?.top ?? 0) });
  }, []);

  useEffect(() => {
    const abortCtrl = new AbortController();
    setLocalManifest(null);
    setLoadError(null);

    loadManifest(genderModel, abortCtrl.signal).then(
      (data) => {
        setLocalManifest(data);
        setManifest(data);

        if (genderModel !== DEFAULT_INITIAL_MODEL) return;
        restoreView(
          sanitiseViewPreferences(
            readStoredView(),
            data.systems.map((s) => s.system),
          ),
        );
      },
      (err: unknown) => {
        if (abortCtrl.signal.aborted) return;
        setLoadError(err instanceof Error ? err.message : String(err));
      },
    );

    return () => abortCtrl.abort();
  }, [genderModel, setManifest, restoreView]);

  if (loadError) return <ViewerFallback message={loadError} />;
  if (!manifest) return <ViewerFallback message="Loading anatomy…" />;

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full"
      style={paused ? { visibility: "hidden" } : undefined}
      onPointerDown={(e) => {
        if (e.button === 2) pointerStartLoc.current = { x: e.clientX, y: e.clientY };
        beginPress(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        beginTrack(e.clientX, e.clientY);
        if (!consumeDepthStackReport()) clearDepthStack();
      }}
      onClick={(e) => {
        if (!(e.target instanceof HTMLCanvasElement)) return;
        if (pressTravelled()) return;
        if (consumeClickReport()) return;
        const topHit = useSceneStore.getState().depthStack[0];
        if (topHit) selectFromViewport(topHit, e.ctrlKey || e.metaKey);
      }}
      onPointerLeave={clearDepthStack}
      onContextMenu={(e) => e.preventDefault()}
    >
      <Canvas
        camera={{ position: [0, 0.2, 2.4], fov: 45, near: 0.05, far: 100 }}
        dpr={[1, 2.5]}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.96,
        }}
        performance={{ min: 0.5 }}
        frameloop={paused ? "never" : "always"}
      >
        <color attach="background" args={[backgroundTheme(background).canvas]} />
        <AdaptiveDpr pixelated={false} />
        <AdaptiveEvents />
        <Suspense fallback={null}>
          <AnatomyScene manifest={manifest} onContextMenu={handleOpenContextMenu} />
        </Suspense>
        <RenderProbe />
        <PointerRouting splitting={isMultiViewSplit} />
        {isMultiViewSplit && <StudyViews />}
      </Canvas>

      {!isMultiViewSplit && <LassoSelect container={containerRef} />}
      <LabelOverlay
        panel={isMultiViewSplit ? domRect(mainRect(activeViews)) : FULL_CANVAS}
      />
      {isMultiViewSplit && <StudyViewsFrame />}

      {/* Top Contextual Scene Bar & Slice View Overlay */}
      <SceneContextBar />
      <SliceViewOverlay />

      {/* Conditional Diagnostic / Simulation Stack (shown only when explicitly active) */}
      <div className="pointer-events-none absolute bottom-14 end-16 z-20 flex max-h-[calc(100%-6rem)] flex-col items-end justify-end gap-1.5 overflow-y-auto">
        <RenderStatsPanel />
        {scanEnabled && (
          <>
            <ScanReadout />
            <ScanControls />
            <AxialView />
          </>
        )}
        {physiologyActive && (
          <>
            <HeartControls />
            <BreathControls />
          </>
        )}
        {isMultiViewSplit && <ClosedViews />}
      </div>

      <DepthProbe />
      <HoverLabel />
      {colourLegendOpen && <ColourLegend />}
      <IsolationBar />
      <PathwayBar />
      <SelectionBar />
      <IlluminationBar />
      <ExplodeBar />
      <BottomGestureHint />
      <SceneToolsPopover />
      <StructureMenu target={activeMenu} onClose={() => setActiveMenu(null)} />
    </div>
  );
}
