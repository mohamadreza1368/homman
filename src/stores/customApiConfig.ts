import { create } from "zustand";

export const CUSTOM_API_STORAGE_KEY = "hoomaan.customApi.v1";
export const CUSTOM_API_SESSION_KEY = "hoomaan.customApi.sessionKey.v1";

export interface CustomApiConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
}

interface PersistedCustomApiEndpoint {
  baseUrl: string;
  model: string;
}

interface CustomApiState extends CustomApiConfig {
  models: string[];
  setConfig: (patch: Partial<CustomApiConfig>) => void;
  setModels: (models: string[]) => void;
  clearConfig: () => void;
}

export function normalizeBaseUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  return trimmed.replace(/\/chat\/completions$/i, "").replace(/\/models$/i, "");
}

export function isCustomApiConfigured(config: Pick<CustomApiConfig, "baseUrl" | "model">): boolean {
  return Boolean(normalizeBaseUrl(config.baseUrl) && config.model.trim());
}

function writeSessionApiKey(apiKey: string): void {
  try {
    if (typeof window === "undefined" || !window.sessionStorage) return;
    if (apiKey) {
      window.sessionStorage.setItem(CUSTOM_API_SESSION_KEY, apiKey);
    } else {
      window.sessionStorage.removeItem(CUSTOM_API_SESSION_KEY);
    }
  } catch {
    // Keep key in memory only when sessionStorage is restricted.
  }
}

function readSessionApiKey(): string {
  try {
    if (typeof window === "undefined" || !window.sessionStorage) return "";
    return window.sessionStorage.getItem(CUSTOM_API_SESSION_KEY) ?? "";
  } catch {
    return "";
  }
}

function writeStoredEndpoint(endpoint: PersistedCustomApiEndpoint): void {
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    const safePayload: PersistedCustomApiEndpoint = {
      baseUrl: endpoint.baseUrl,
      model: endpoint.model,
    };
    window.localStorage.setItem(CUSTOM_API_STORAGE_KEY, JSON.stringify(safePayload));
  } catch {
    // Keep config in memory when storage is unavailable.
  }
}

/**
 * Reads persisted endpoint metadata (`baseUrl`, `model`) from `localStorage`
 * and session-scoped `apiKey` from `sessionStorage`.
 * If a legacy build stored `apiKey` in `localStorage`, migrates it to `sessionStorage`
 * and scrubs `apiKey` from `localStorage` immediately.
 */
export function readStoredConfig(): CustomApiConfig {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return { baseUrl: "", apiKey: readSessionApiKey(), model: "" };
    }
    const raw = window.localStorage.getItem(CUSTOM_API_STORAGE_KEY);
    if (!raw) {
      return { baseUrl: "", apiKey: readSessionApiKey(), model: "" };
    }
    const parsed = JSON.parse(raw) as Partial<CustomApiConfig>;
    const baseUrl = typeof parsed.baseUrl === "string" ? parsed.baseUrl : "";
    const model = typeof parsed.model === "string" ? parsed.model : "";

    let apiKey = readSessionApiKey();
    if (typeof parsed.apiKey === "string") {
      if (!apiKey && parsed.apiKey) {
        apiKey = parsed.apiKey;
        writeSessionApiKey(apiKey);
      }
      // Scrub legacy plaintext apiKey from localStorage
      writeStoredEndpoint({ baseUrl, model });
    }

    return { baseUrl, apiKey, model };
  } catch {
    return { baseUrl: "", apiKey: readSessionApiKey(), model: "" };
  }
}

const initial = readStoredConfig();

export const useCustomApiConfig = create<CustomApiState>((set, get) => ({
  baseUrl: initial.baseUrl,
  apiKey: initial.apiKey,
  model: initial.model,
  models: [],
  setConfig: (patch) => {
    const next: CustomApiConfig = {
      baseUrl: patch.baseUrl !== undefined ? patch.baseUrl : get().baseUrl,
      apiKey: patch.apiKey !== undefined ? patch.apiKey : get().apiKey,
      model: patch.model !== undefined ? patch.model : get().model,
    };
    writeStoredEndpoint({ baseUrl: next.baseUrl, model: next.model });
    writeSessionApiKey(next.apiKey);
    set(next);
  },
  setModels: (models) => set({ models }),
  clearConfig: () => {
    writeStoredEndpoint({ baseUrl: "", model: "" });
    writeSessionApiKey("");
    set({ baseUrl: "", apiKey: "", model: "", models: [] });
  },
}));
