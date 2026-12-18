import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * Verifies production Vite build artifacts exist and enforces bundle size budgets
 * so accidental eager imports do not bloat mobile initial download size.
 */
const DIST_DIR = join(process.cwd(), "dist");
const ASSETS_DIR = join(DIST_DIR, "assets");

const MAX_MAIN_ENTRY_KB = 1200;

if (!existsSync(join(DIST_DIR, "index.html")) || !existsSync(ASSETS_DIR)) {
  console.error("Bundle budget check failed: dist/index.html or dist/assets/ missing. Run `pnpm build` first.");
  process.exit(1);
}

const files = readdirSync(ASSETS_DIR);
const mainChunk = files.find((f) => /^index-[A-Za-z0-9_-]+\.js$/.test(f));

if (!mainChunk) {
  console.error("Bundle budget check failed: could not locate main entry index-*.js in dist/assets/.");
  process.exit(1);
}

const mainSizeKb = Math.round((statSync(join(ASSETS_DIR, mainChunk)).size / 1024) * 10) / 10;
console.log(`Main entry chunk (${mainChunk}): ${mainSizeKb} KB (budget: <= ${MAX_MAIN_ENTRY_KB} KB)`);

if (mainSizeKb > MAX_MAIN_ENTRY_KB) {
  console.error(
    `Bundle budget exceeded: ${mainChunk} is ${mainSizeKb} KB, above the ${MAX_MAIN_ENTRY_KB} KB budget.`,
  );
  process.exit(1);
}

console.log("Bundle budget check passed.");
