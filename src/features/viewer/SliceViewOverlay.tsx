import { ChevronDown, ChevronUp, ScanLine } from "lucide-react";

import type { SectionPlane } from "@/lib/schemas";
import { useInterfaceLanguage } from "@/stores/interfaceLanguage";
import { useScanStore } from "@/stores/scanStore";
import { useSceneStore } from "@/stores/sceneStore";

const SLICE_PLANES: readonly {
  id: SectionPlane;
  labelFa: string;
  labelEn: string;
}[] = [
  { id: "axial", labelFa: "محوری (Axial)", labelEn: "Axial" },
  { id: "coronal", labelFa: "تاجی (Coronal)", labelEn: "Coronal" },
  { id: "sagittal", labelFa: "سهمی (Sagittal)", labelEn: "Sagittal" },
];

/**
 * Floating cross-section plane selector pill + vertical height/depth slice slider.
 * Appears only when "Slice view" mode is active in the top bar.
 */
export function SliceViewOverlay() {
  const fa = useInterfaceLanguage((s) => s.language === "fa");
  const crossSection = useSceneStore((s) => s.crossSection);
  const applyCommand = useSceneStore((s) => s.applyCommand);
  const scanEnabled = useScanStore((s) => s.enabled);
  const toggleScan = useScanStore((s) => s.toggle);

  if (!crossSection) return null;

  const activePlane = crossSection.plane;
  const position = crossSection.position;

  // Approximate anatomical height readout from floor (0..180 cm) for axial, or % offset for coronal/sagittal
  const approxCm = Math.round(((position + 1) / 2) * 175);
  const levelReadout =
    activePlane === "axial"
      ? fa
        ? `${approxCm} سانتی‌متر از کف`
        : `${approxCm} cm from floor`
      : fa
        ? `مقطع ${Math.round(((position + 1) / 2) * 100)}٪`
        : `${Math.round(((position + 1) / 2) * 100)}% depth`;

  const stepPosition = (delta: number) => {
    const next = Math.max(-1, Math.min(1, Math.round((position + delta) * 100) / 100));
    applyCommand({ action: "set_cross_section", plane: activePlane, position: next });
  };

  return (
    <>
      {/* Top Sub-Pill: Axial | Coronal | Sagittal */}
      <div className="pointer-events-none absolute inset-x-0 top-14 z-30 flex justify-center px-3">
        <div
          dir={fa ? "rtl" : "ltr"}
          role="group"
          aria-label={fa ? "صفحه برش مقطعی" : "Slice plane"}
          className="pointer-events-auto flex items-center gap-1 rounded-full border border-slate-700/70 bg-slate-950/90 p-1 shadow-2xl backdrop-blur-2xl ring-1 ring-white/5"
        >
          {SLICE_PLANES.map((plane) => {
            const isActive = activePlane === plane.id;
            return (
              <button
                key={plane.id}
                type="button"
                aria-pressed={isActive}
                onClick={() =>
                  applyCommand({
                    action: "set_cross_section",
                    plane: plane.id,
                    position: isActive ? position : 0,
                  })
                }
                className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                  isActive
                    ? "bg-teal-500 text-slate-950 shadow-sm"
                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                }`}
              >
                {fa ? plane.labelFa : plane.labelEn}
              </button>
            );
          })}

          <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-slate-800" />

          <button
            type="button"
            onClick={toggleScan}
            aria-pressed={scanEnabled}
            title={
              fa
                ? "فعالسازی پرتوی اسکنر نوری همزمان با برش"
                : "Toggle optical light-sweep scanner"
            }
            className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
              scanEnabled
                ? "bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/50"
                : "text-slate-400 hover:bg-slate-800/80 hover:text-cyan-200"
            }`}
          >
            <ScanLine className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{fa ? "پرتوی اسکن" : "Scan beam"}</span>
          </button>
        </div>
      </div>

      {/* Right-Edge Vertical Slice Slider */}
      <aside
        aria-label={fa ? "کنترل سطح برش" : "Slice level slider"}
        className="pointer-events-auto absolute end-4 top-1/2 z-20 flex -translate-y-1/2 items-center gap-2.5"
      >
        <div className="hidden rounded-full border border-teal-500/35 bg-slate-950/90 px-3 py-1 text-[11px] font-medium tabular-nums text-teal-200 shadow-xl backdrop-blur-xl sm:block">
          {levelReadout}
        </div>

        <div className="flex flex-col items-center gap-2 rounded-full border border-slate-700/70 bg-slate-950/90 px-2 py-3 shadow-2xl backdrop-blur-2xl ring-1 ring-white/5">
          <button
            type="button"
            onClick={() => stepPosition(0.06)}
            aria-label={fa ? "مقطع بالاتر" : "Next upper slice"}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-800 bg-slate-900 text-slate-300 transition hover:border-teal-500/50 hover:text-teal-200"
          >
            <ChevronUp className="h-4 w-4" />
          </button>

          <span className="text-[8.5px] font-semibold uppercase tracking-wider text-slate-500">
            {fa ? "بالا" : "TOP"}
          </span>

          <div className="relative flex h-56 w-6 items-center justify-center">
            <input
              type="range"
              min={-1}
              max={1}
              step={0.01}
              value={position}
              aria-label={fa ? "تنظیم ارتفاع برش مقطعی" : "Slice level"}
              onChange={(e) =>
                applyCommand({
                  action: "set_cross_section",
                  plane: activePlane,
                  position: Number(e.target.value),
                })
              }
              className="h-2 w-52 -rotate-90 cursor-ns-resize accent-teal-400"
            />
          </div>

          <span className="text-[8.5px] font-semibold uppercase tracking-wider text-slate-500">
            {fa ? "پایین" : "BOT"}
          </span>

          <button
            type="button"
            onClick={() => stepPosition(-0.06)}
            aria-label={fa ? "مقطع پایین‌تر" : "Next lower slice"}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-800 bg-slate-900 text-slate-300 transition hover:border-teal-500/50 hover:text-teal-200"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      </aside>
    </>
  );
}
