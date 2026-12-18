import { Component, type ErrorInfo, type ReactNode } from "react";
import { useInterfaceLanguage } from "@/stores/interfaceLanguage";

interface ErrorBoundaryProps {
  children: ReactNode;
  sectionFa?: string;
  sectionEn?: string;
  isWebGlViewport?: boolean;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Resilient error boundary isolating failures in WebGL 3D rendering, lazy-loaded
 * sidebar modules, and assistant panels so the rest of the workspace remains usable.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public override state: ErrorBoundaryState = { error: null };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  public override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("[Hoomaan ErrorBoundary]", error, info.componentStack);
  }

  private handleReset = (): void => {
    this.setState({ error: null });
  };

  public override render(): ReactNode {
    const { error } = this.state;
    if (!error) return this.props.children;

    const fa = useInterfaceLanguage.getState().language === "fa";
    const section = fa
      ? (this.props.sectionFa ?? "این بخش")
      : (this.props.sectionEn ?? "this section");

    return (
      <div
        role="alert"
        dir={fa ? "rtl" : "ltr"}
        className="flex h-full min-h-[160px] w-full flex-col items-center justify-center gap-3 bg-slate-950/90 p-5 text-center text-slate-200"
      >
        <div className="max-w-md rounded-2xl border border-rose-500/35 bg-slate-900/95 p-5 shadow-xl">
          <p className="text-sm font-bold text-rose-300">
            {fa ? `خطا در بارگذاری ${section}` : `Failed to load ${section}`}
          </p>
          <p className="mt-2 text-xs leading-5 text-slate-400">
            {this.props.isWebGlViewport
              ? fa
                ? "ممکن است شتاب‌دهنده گرافیکی (WebGL) مرورگر شما غیرفعال یا با کمبود حافظه مواجه شده باشد."
                : "Your browser's WebGL graphics context may be disabled or out of memory."
              : fa
                ? "مشکلی در اجرای این بخش رخ داد. سایر بخش‌های اطلس همچنان فعال هستند."
                : "An unexpected error occurred in this module. Other workspace panels remain active."}
          </p>
          {error.message && (
            <p className="mt-2 truncate rounded bg-slate-950 px-2.5 py-1 font-mono text-[10px] text-slate-500" dir="ltr">
              {error.message}
            </p>
          )}
          <button
            type="button"
            onClick={this.handleReset}
            className="mt-4 rounded-xl border border-teal-400/40 bg-teal-500/20 px-4 py-1.5 text-xs font-semibold text-teal-200 transition hover:bg-teal-500/30"
          >
            {fa ? "تلاش دوباره" : "Try again"}
          </button>
        </div>
      </div>
    );
  }
}
