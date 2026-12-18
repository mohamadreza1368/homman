import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { readFileSync } from "node:fs";
import { fileURLToPath, URL } from "node:url";

// Tauri expects a fixed port and fails if it is not available.
const DEV_PORT = 1420;

/**
 * The version the interface shows, baked in at build time.
 *
 * Read from package.json rather than declared here, because a version typed in
 * a second place is a version that will disagree with the first one. Five files
 * already carry it and `tools/check-version.mjs` gates them, so this is not a
 * sixth source — it is the first of them, quoted.
 */
const APP_VERSION = JSON.parse(
  readFileSync(fileURLToPath(new URL("./package.json", import.meta.url)), "utf8"),
).version;

export default defineConfig({
  plugins: [react(), tailwindcss()],

  define: {
    __APP_VERSION__: JSON.stringify(APP_VERSION),
  },

  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
    dedupe: ["react", "react-dom", "three"],
  },

  optimizeDeps: {
    entries: ["index.html"],
  },

  clearScreen: false,
  server: {
    host: "127.0.0.1",
    port: DEV_PORT,
    strictPort: true,
    watch: {
      ignored: ["**/src-tauri/**", "**/engine/**", "**/vendor_refs/**"],
    },
  },

  build: {
    // Matches the WebView2 / WKWebView baseline Tauri v2 targets.
    target: "es2022",
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("@react-three")) {
            return "vendor-r3f";
          }
          if (id.includes("/three/") || id.includes("\\three\\") || id.includes("three-stdlib")) {
            return "vendor-three";
          }
          if (
            id.includes("react-markdown") ||
            id.includes("remark-") ||
            id.includes("micromark") ||
            id.includes("mdast") ||
            id.includes("unist") ||
            id.includes("vfile")
          ) {
            return "vendor-markdown";
          }
          if (id.includes("lucide-react")) {
            return "vendor-icons";
          }
          return undefined;
        },
      },
    },
  },
});
