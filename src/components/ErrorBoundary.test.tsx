import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useInterfaceLanguage } from "@/stores/interfaceLanguage";
import { ErrorBoundary } from "./ErrorBoundary";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("ErrorBoundary", () => {
  it("isolates a throwing child and recovers when Try again is clicked", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    useInterfaceLanguage.setState({ language: "fa" });

    let shouldThrow = true;
    function FragileChild() {
      if (shouldThrow) {
        throw new Error("Simulated chunk failure");
      }
      return <div>Recovered module content</div>;
    }

    render(
      <ErrorBoundary sectionFa="پنل آزمایشی" sectionEn="Test panel">
        <FragileChild />
      </ErrorBoundary>,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    expect(screen.getByText("خطا در بارگذاری پنل آزمایشی")).toBeTruthy();
    expect(screen.getByText("Simulated chunk failure")).toBeTruthy();

    shouldThrow = false;
    fireEvent.click(screen.getByRole("button", { name: "تلاش دوباره" }));
    expect(screen.getByText("Recovered module content")).toBeTruthy();
  });
});
