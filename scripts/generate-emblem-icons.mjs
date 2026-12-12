/**
 * Regenerates MLBB emblem + talent PNGs and Land of Dawn map.
 * Delegates to fetch-mlbb-visuals.mjs (Fandom Moonton assets — no neon stubs, no LoL map).
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const script = path.join(__dirname, "fetch-mlbb-visuals.mjs");
const r = spawnSync(process.execPath, [script], { stdio: "inherit" });
process.exit(r.status ?? 1);
