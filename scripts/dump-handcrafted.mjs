/**
 * Dump current HEROES from compiled-ish parse of heroes.ts via dynamic eval of
 * a stripped module. Prefer: run after generating to merge overrides.
 * Here we regex-extract id list and rely on generate script's OVERRIDE file.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = fs.readFileSync(path.join(ROOT, "src/data/heroes.ts"), "utf8");
const ids = [...src.matchAll(/hero\(\{\s*\n\s*id:\s*"([^"]+)"/g)].map(
  (m) => m[1],
);
console.log(JSON.stringify({ count: ids.length, ids }, null, 2));
fs.writeFileSync(
  path.join(ROOT, "tmp_assets/handcrafted-ids.json"),
  JSON.stringify(ids, null, 2),
);
