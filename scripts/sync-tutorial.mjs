#!/usr/bin/env node
/**
 * Scans source for interactive tutorial targets and writes
 * src/data/tutorial-catalog.json with TUTORIAL_HASH.
 */
import { createHash } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const srcRoot = path.join(root, "src");
const outFile = path.join(srcRoot, "data", "tutorial-catalog.json");

const ATTR_RE =
  /data-(?:help|tutorial)=["'`]([^"'`]+)["'`]/g;
const INTERACTIVE_HINT_RE =
  /<(?:button|select|a\b|Link\b)[^>]*(?:data-(?:help|tutorial)=["'`]([^"'`]+)["'`])/gi;

async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === "node_modules" || e.name === ".next") continue;
      files.push(...(await walk(full)));
    } else if (/\.(tsx|ts|jsx|js)$/.test(e.name)) {
      files.push(full);
    }
  }
  return files;
}

function collectFromText(text, file) {
  const found = new Map();
  let m;
  ATTR_RE.lastIndex = 0;
  while ((m = ATTR_RE.exec(text))) {
    const value = m[1].trim();
    if (!value) continue;
    const key = value.toLowerCase();
    if (!found.has(key)) {
      found.set(key, {
        id: value,
        file: path.relative(root, file).replace(/\\/g, "/"),
        kind: text.slice(Math.max(0, m.index - 40), m.index).includes("data-help")
          ? "help"
          : "tutorial",
      });
    }
  }
  INTERACTIVE_HINT_RE.lastIndex = 0;
  while ((m = INTERACTIVE_HINT_RE.exec(text))) {
    const value = (m[1] || "").trim();
    if (!value) continue;
    const key = value.toLowerCase();
    if (!found.has(key)) {
      found.set(key, {
        id: value,
        file: path.relative(root, file).replace(/\\/g, "/"),
        kind: "interactive",
      });
    }
  }
  return [...found.values()];
}

async function main() {
  const files = await walk(srcRoot);
  const all = [];
  const seen = new Set();
  for (const file of files) {
    const text = await fs.readFile(file, "utf8");
    for (const item of collectFromText(text, file)) {
      const k = item.id.toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k);
      all.push(item);
    }
  }
  all.sort((a, b) => a.id.localeCompare(b.id, "en"));
  const payload = JSON.stringify({
    count: all.length,
    items: all.map((i) => ({ id: i.id, kind: i.kind, file: i.file })),
  });
  const hash = createHash("sha256").update(payload).digest("hex").slice(0, 16);
  const catalog = {
    TUTORIAL_HASH: hash,
    generatedAt: new Date().toISOString(),
    count: all.length,
    items: all,
  };
  await fs.mkdir(path.dirname(outFile), { recursive: true });
  await fs.writeFile(outFile, `${JSON.stringify(catalog, null, 2)}\n`, "utf8");
  console.log(
    `[sync-tutorial] hash=${hash} controls=${all.length} → ${path.relative(root, outFile)}`,
  );
}

main().catch((err) => {
  console.error("[sync-tutorial] failed", err);
  process.exit(1);
});
