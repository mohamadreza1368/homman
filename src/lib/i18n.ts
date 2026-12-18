import { useCallback } from "react";
import { useInterfaceLanguage } from "@/stores/interfaceLanguage";

export interface BilingualString {
  fa: string;
  en: string;
}

/**
 * Selects the localized string from a `{ fa, en }` pair without pulling in heavy runtime i18n overhead.
 */
export function pickLocalized(text: BilingualString, language: "fa" | "en"): string {
  return language === "fa" ? text.fa : text.en;
}

/**
 * Lightweight bilingual translation hook aligned with HOOMAAN's `useInterfaceLanguage` store.
 */
export function useTx() {
  const language = useInterfaceLanguage((s) => s.language);
  const fa = language === "fa";
  const tx = useCallback((faText: string, enText: string) => (fa ? faText : enText), [fa]);
  return { language, fa, tx };
}
