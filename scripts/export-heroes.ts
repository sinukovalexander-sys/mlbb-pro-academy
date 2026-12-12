import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { HEROES } from "../src/data/heroes";

const out = join(process.cwd(), "tmp_assets", "handcrafted-heroes.json");
writeFileSync(out, JSON.stringify(HEROES, null, 2), "utf8");
console.log(`Wrote ${HEROES.length} heroes → ${out}`);
