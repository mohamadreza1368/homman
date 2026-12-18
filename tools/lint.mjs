import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

/**
 * Fast static quality, security, and accessibility linter for HOOMAAN TS/TSX source files.
 * Runs in <500ms locally and in CI without requiring extra third-party binaries.
 */
const ROOT = process.cwd();
const SRC_DIR = join(ROOT, "src");

function collectFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      out.push(...collectFiles(full));
    } else if (/\.(ts|tsx)$/.test(entry)) {
      out.push(full);
    }
  }
  return out;
}

const violations = [];
const files = collectFiles(SRC_DIR);

for (const file of files) {
  const rel = relative(ROOT, file).replaceAll("\\", "/");
  const isTest = /\.test\.(ts|tsx)$/.test(rel);
  const content = readFileSync(file, "utf8");
  const lines = content.split(/\r?\n/);

  lines.forEach((line, idx) => {
    const lineNo = idx + 1;

    if (/@ts-ignore\b/.test(line)) {
      violations.push(`${rel}:${lineNo} — Avoid @ts-ignore; use proper types or @ts-expect-error with reason.`);
    }

    if (/dangerouslySetInnerHTML/.test(line)) {
      violations.push(`${rel}:${lineNo} — Disallowed dangerouslySetInnerHTML.`);
    }

    if (!isTest && /localStorage\.setItem\([^)]*(apiKey|api_key|secret|password)/i.test(line)) {
      violations.push(`${rel}:${lineNo} — Never persist credentials in localStorage.`);
    }

    if (!isTest && /\bdebugger\b/.test(line)) {
      violations.push(`${rel}:${lineNo} — Leftover debugger statement.`);
    }
  });
}

if (violations.length > 0) {
  console.error(`HOOMAAN lint failed with ${violations.length} violation(s):`);
  for (const v of violations) {
    console.error(`  - ${v}`);
  }
  process.exit(1);
}

console.log(`HOOMAAN lint passed across ${files.length} TypeScript files.`);
