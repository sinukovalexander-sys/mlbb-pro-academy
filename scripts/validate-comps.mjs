import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const heroes = JSON.parse(
  fs.readFileSync(path.join(root, "data/heroes.json"), "utf8"),
).heroes;
const byId = Object.fromEntries(heroes.map((h) => [h.id, h]));
const src = fs.readFileSync(path.join(root, "src/data/heroes.ts"), "utf8");

const slotRe = /heroId:\s*"([^"]+)"\s*,\s*role:\s*"([^"]+)"/g;
const all = [];
let m;
while ((m = slotRe.exec(src))) {
  all.push({ heroId: m[1], role: m[2] });
}

const roles = ["roam", "jungle", "mid", "gold", "exp"];
const missing = all.filter((s) => !byId[s.heroId]);
console.log("slots:", all.length, "missing ids:", missing.length ? missing : "none");

if (all.length % 5 !== 0) {
  console.error("slots not multiple of 5");
  process.exit(1);
}

let fail = 0;
for (let i = 0; i < all.length; i += 5) {
  const group = all.slice(i, i + 5);
  const rs = group.map((g) => g.role);
  const set = new Set(rs);
  const ok =
    set.size === 5 && roles.every((r) => set.has(r)) && new Set(group.map((g) => g.heroId)).size === 5;
  if (!ok) {
    console.error("BAD group", i / 5 + 1, group);
    fail++;
  }
}

if (missing.length || fail) {
  console.error("VALIDATION FAILED", { missing, fail });
  process.exit(1);
}
console.log("ALL GROUPS OK:", all.length / 5);
