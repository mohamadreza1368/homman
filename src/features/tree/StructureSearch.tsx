import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronsLeft, ChevronsRight, Search, X } from "lucide-react";

import type { ManifestOrgan } from "@/lib/schemas";
import { useInterfaceLanguage } from "@/stores/interfaceLanguage";
import { organLabel, useSceneStore } from "@/stores/sceneStore";
import { normalizeSearchTerm } from "./anatomyTreeEngine";
import { PERSIAN_SYSTEM_NAMES } from "./treeConstants";

const MAX_DISPLAY_MATCHES = 35;

/**
 * Compact top search bar + panel-collapse trigger inside the floating Systems card.
 * Supports '/' global keyboard shortcut and multilingual Persian/English/Latin matching.
 */
export function StructureSearch() {
  const isPersian = useInterfaceLanguage((state) => state.language === "fa");
  const organInventory = useSceneStore((state) => state.organs);
  const hiddenSystemsList = useSceneStore((state) => state.hiddenSystems);
  const markOrganSelected = useSceneStore((state) => state.selectOrgan);
  const setHoveredOrganId = useSceneStore((state) => state.setHovered);
  const executeSceneCmd = useSceneStore((state) => state.applyCommand);
  const toggleSystemVisibility = useSceneStore((state) => state.toggleSystem);

  const [inputQuery, setInputQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const normalizedQuery = normalizeSearchTerm(inputQuery);

  useEffect(() => {
    const onFocusSearch = () => {
      inputRef.current?.focus();
      inputRef.current?.select();
    };
    const onGlobalSlash = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      window.dispatchEvent(new CustomEvent("hoomaan:ensure-tree-open"));
      window.setTimeout(() => inputRef.current?.focus(), 20);
    };

    window.addEventListener("hoomaan:focus-search", onFocusSearch);
    window.addEventListener("keydown", onGlobalSlash);
    return () => {
      window.removeEventListener("hoomaan:focus-search", onFocusSearch);
      window.removeEventListener("keydown", onGlobalSlash);
    };
  }, []);

  const matchingStructures = useMemo(() => {
    if (normalizedQuery.length < 2) return [];

    const matchedItems: ManifestOrgan[] = [];
    for (const item of Object.values(organInventory)) {
      const labelNorm = normalizeSearchTerm(organLabel(item));
      const enNorm = normalizeSearchTerm(item.name_en);
      const latinNorm = normalizeSearchTerm(item.ta2_latin);
      if (
        labelNorm.includes(normalizedQuery) ||
        enNorm.includes(normalizedQuery) ||
        latinNorm.includes(normalizedQuery)
      ) {
        matchedItems.push(item);
      }
    }

    matchedItems.sort((first, second) => first.name_en.length - second.name_en.length);
    return matchedItems;
  }, [organInventory, normalizedQuery]);

  const visibleMatches = matchingStructures.slice(0, MAX_DISPLAY_MATCHES);

  function handleSelectStructure(organ: ManifestOrgan) {
    if (hiddenSystemsList.includes(organ.system)) {
      toggleSystemVisibility(organ.system);
    }
    markOrganSelected(organ.organ_id);
    executeSceneCmd({ action: "focus_organ", organ_id: organ.organ_id });
    setInputQuery("");
  }

  return (
    <section className="px-3 pt-3 pb-2">
      <div className="flex items-center gap-1.5">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
          />
          <input
            ref={inputRef}
            type="search"
            value={inputQuery}
            onChange={(event) => setInputQuery(event.target.value)}
            placeholder={isPersian ? "جستجوی صحنه یا ساختار…" : "Search for a structure…"}
            aria-label={isPersian ? "جستجوی صحنه یا ساختار" : "Search for a structure"}
            className="h-8.5 w-full rounded-xl border border-slate-700/80 bg-slate-900/90 ps-8 pe-7 text-xs text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-teal-400/70 focus:ring-1 focus:ring-teal-500/30"
          />
          {inputQuery.length > 0 ? (
            <button
              type="button"
              onClick={() => setInputQuery("")}
              aria-label={isPersian ? "پاک کردن جستجو" : "Clear search"}
              className="absolute end-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd
              aria-hidden="true"
              className="pointer-events-none absolute end-2 top-1/2 -translate-y-1/2 rounded border border-slate-700/80 bg-slate-800/80 px-1.5 py-0.2 font-mono text-[10px] text-slate-400"
            >
              /
            </kbd>
          )}
        </div>

        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent("hoomaan:close-tree"))}
          title={isPersian ? "جمع کردن پنل دستگاه‌ها" : "Collapse the systems panel"}
          aria-label={isPersian ? "جمع کردن پنل دستگاه‌ها" : "Collapse the systems panel"}
          className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/90 text-slate-400 transition hover:border-teal-400/50 hover:text-teal-200"
        >
          {isPersian ? (
            <ChevronsRight className="h-4 w-4" />
          ) : (
            <ChevronsLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      {normalizedQuery.length >= 2 && (
        <div className="mt-2 max-h-60 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950/95 shadow-xl">
          {visibleMatches.length === 0 && (
            <p className="px-3 py-2.5 text-[11px] text-slate-500">
              {isPersian ? "ساختاری پیدا نشد." : "No matching structure found."}
            </p>
          )}
          {visibleMatches.map((organ) => {
            const isSystemInactive = hiddenSystemsList.includes(organ.system);
            return (
              <button
                key={organ.organ_id}
                type="button"
                onMouseEnter={() => !isSystemInactive && setHoveredOrganId(organ.organ_id)}
                onMouseLeave={() => setHoveredOrganId(null)}
                onClick={() => handleSelectStructure(organ)}
                className="flex w-full flex-col items-start gap-0.5 border-b border-slate-900/90 px-2.5 py-1.5 text-start transition last:border-0 hover:bg-slate-800/70"
              >
                <span className="w-full truncate text-xs font-medium text-slate-100">
                  {organLabel(organ)}
                </span>
                <span className="flex w-full items-center justify-between gap-1.5">
                  <span className="min-w-0 flex-1 truncate text-[10px] italic text-slate-400">
                    {organ.ta2_latin || organ.name_en}
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-1.5 py-0.2 text-[9px] ${
                      isSystemInactive
                        ? "bg-teal-500/15 text-teal-300"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {isPersian
                      ? (PERSIAN_SYSTEM_NAMES[organ.system] ?? organ.system)
                      : organ.system}
                  </span>
                </span>
              </button>
            );
          })}
          {matchingStructures.length > visibleMatches.length && (
            <p className="px-2.5 py-1.5 text-[10px] text-slate-500">
              {isPersian
                ? `${matchingStructures.length - visibleMatches.length} مورد دیگر — عبارت را دقیق‌تر کنید.`
                : `${matchingStructures.length - visibleMatches.length} more — refine your search.`}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
