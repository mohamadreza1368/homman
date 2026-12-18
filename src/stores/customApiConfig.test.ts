import { beforeEach, describe, expect, it } from "vitest";
import {
  CUSTOM_API_SESSION_KEY,
  CUSTOM_API_STORAGE_KEY,
  readStoredConfig,
  useCustomApiConfig,
} from "./customApiConfig";

describe("customApiConfig credential isolation", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    useCustomApiConfig.getState().clearConfig();
  });

  it("never writes apiKey to localStorage while keeping it in sessionStorage", () => {
    useCustomApiConfig.getState().setConfig({
      baseUrl: "https://api.example.com/v1",
      apiKey: "sk-secret-dont-persist-on-disk",
      model: "med-gpt",
    });

    const rawLocal = window.localStorage.getItem(CUSTOM_API_STORAGE_KEY);
    expect(rawLocal).toBeTruthy();
    expect(rawLocal).not.toContain("sk-secret-dont-persist-on-disk");
    expect(rawLocal).not.toContain("apiKey");

    const parsedLocal = JSON.parse(rawLocal!) as Record<string, unknown>;
    expect(parsedLocal).toEqual({
      baseUrl: "https://api.example.com/v1",
      model: "med-gpt",
    });
    expect(window.sessionStorage.getItem(CUSTOM_API_SESSION_KEY)).toBe(
      "sk-secret-dont-persist-on-disk",
    );
  });

  it("migrates and scrubs legacy plaintext apiKey from localStorage on read", () => {
    window.localStorage.setItem(
      CUSTOM_API_STORAGE_KEY,
      JSON.stringify({
        baseUrl: "https://legacy.example.com/v1",
        apiKey: "sk-legacy-key-999",
        model: "legacy-model",
      }),
    );

    const migrated = readStoredConfig();
    expect(migrated.apiKey).toBe("sk-legacy-key-999");
    expect(window.sessionStorage.getItem(CUSTOM_API_SESSION_KEY)).toBe("sk-legacy-key-999");

    const scrubbedLocal = window.localStorage.getItem(CUSTOM_API_STORAGE_KEY)!;
    expect(scrubbedLocal).not.toContain("sk-legacy-key-999");
    expect(scrubbedLocal).not.toContain("apiKey");
  });

  it("removes sessionStorage apiKey when clearConfig is called", () => {
    useCustomApiConfig.getState().setConfig({
      baseUrl: "https://api.example.com/v1",
      apiKey: "sk-temp",
      model: "m1",
    });
    useCustomApiConfig.getState().clearConfig();

    expect(window.sessionStorage.getItem(CUSTOM_API_SESSION_KEY)).toBeNull();
    expect(useCustomApiConfig.getState().apiKey).toBe("");
  });
});
