/**
 * Downloads original MLBB hero/item icons used by the app.
 * Sources (in order): NerveCheats HeroIcon.zip, p3hndrx/MLBB-API portraits,
 * arena.rone.dev equipment CDN (youngjoygame via wsrv), local cache.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";
import https from "node:https";
import http from "node:http";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const HERO_OUT = path.join(ROOT, "public", "images", "heroes");
const ITEM_OUT = path.join(ROOT, "public", "images", "items");
const TMP = path.join(ROOT, "tmp_assets");
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

const HEROES = [
  { id: "atlas", names: ["Atlas"] },
  { id: "diggie", names: ["Diggie"] },
  { id: "valir", names: ["Valir"] },
  { id: "fanny", names: ["Fanny"] },
  { id: "ling", names: ["Ling"] },
  { id: "xavier", names: ["Xavier"] },
  { id: "layla", names: ["Layla"] },
  { id: "chou", names: ["Chou"] },
  { id: "estes", names: ["Estes"] },
  { id: "terizla", names: ["Terizla"] },
  { id: "angela", names: ["Angela"] },
  { id: "chip", names: ["Chip"] },
  { id: "tigreal", names: ["Tigreal"] },
  { id: "ixia", names: ["Ixia"] },
  { id: "change", names: ["Chang'e", "Change", "Chang’e"] },
  { id: "khufra", names: ["Khufra"] },
  { id: "karrie", names: ["Karrie"] },
  { id: "yve", names: ["Yve"] },
  { id: "fredrinn", names: ["Fredrinn"] },
  { id: "barats", names: ["Barats"] },
  { id: "ruby", names: ["Ruby"] },
  { id: "claude", names: ["Claude"] },
  { id: "saber", names: ["Saber"] },
  { id: "lancelot", names: ["Lancelot"] },
  { id: "franco", names: ["Franco"] },
  { id: "melissa", names: ["Melissa"] },
  { id: "gusion", names: ["Gusion"] },
  { id: "kagura", names: ["Kagura"] },
  { id: "beatrix", names: ["Beatrix"] },
  { id: "wanwan", names: ["Wanwan", "WanWan"] },
  { id: "julian", names: ["Julian"] },
  { id: "joy", names: ["Joy"] },
  { id: "mathilda", names: ["Mathilda"] },
  { id: "lolita", names: ["Lolita"] },
  { id: "phoveus", names: ["Phoveus"] },
  { id: "hayabusa", names: ["Hayabusa"] },
  { id: "alice", names: ["Alice"] },
  { id: "brody", names: ["Brody"] },
  { id: "harith", names: ["Harith"] },
  { id: "nana", names: ["Nana"] },
  { id: "minotaur", names: ["Minotaur"] },
  { id: "edith", names: ["Edith"] },
  { id: "yuzhong", names: ["Yu Zhong", "Yuzhong", "YuZhong"] },
  { id: "arlott", names: ["Arlott"] },
  { id: "paquito", names: ["Paquito"] },
];

/** Extra matchers when enName alone is ambiguous / renamed in catalog. */
const ITEM_MATCH_EXTRA = {
  necklace: (n) =>
    n.includes("锁魂项链") ||
    n === "necklace of durance" ||
    n.includes("durance"),
  twilight: (n) => n.startsWith("twilight armor"),
  haas: (n) => n.includes("haas"),
  favor: (n) =>
    n === "roaming boots - favor" ||
    n.endsWith("- favor") ||
    n === "courage mask",
  conceal: (n) =>
    n === "roaming boots - conceal" ||
    n.includes("- conceal") ||
    n === "shadow mask",
  dire_hit: (n) =>
    n === "roaming boots - dire hit" ||
    n.includes("dire hit") ||
    n === "awe mask",
  encourage: (n) =>
    n === "roaming boots - encourage" ||
    n.includes("- encourage"),
  ice_retri: (n) =>
    n.includes("ice hunter") ||
    n === "ice retribution" ||
    n.includes("ice hunter's"),
  blood_retri: (n) =>
    n.includes("behemoth hunter") ||
    n.includes("blood retribution") ||
    n.includes("blood hunter"),
  flame_retri: (n) =>
    n.includes("flame hunter") ||
    n.includes("flame retribution"),
  courage_mask: (n) => n === "courage mask" || n === "wooden mask",
  queen_wings: (n) => n === "queen's wings" || n.includes("女王之翼"),
  rapid_boots: (n) => n === "rapid boots" || n === "swift boots",
  demon_boots: (n) => n === "demon boots",
  magic_boots: (n) => n === "magic boots",
  tough_boots: (n) => n === "tough boots",
  warrior_boots: (n) => n === "warrior boots",
  arcane_boots: (n) => n === "arcane boots",
  swift_boots: (n) => n === "swift boots",
};

function loadItemDefs() {
  const p = path.join(ROOT, "data", "items.json");
  const raw = JSON.parse(fs.readFileSync(p, "utf8"));
  return (raw.items || []).map((item) => {
    const en = (item.enName || "").toLowerCase();
    const extra = ITEM_MATCH_EXTRA[item.id];
    return {
      id: item.id,
      enName: item.enName,
      match: (n) => {
        const name = (n || "").toLowerCase();
        if (extra && extra(name)) return true;
        if (!en) return false;
        if (name === en) return true;
        // prefer exact equipment finals over "Boots - Favor" hybrids
        if (name.startsWith(en + " -")) return false;
        return name === en || name.startsWith(en + " (");
      },
    };
  });
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function fetchBuffer(url, redirects = 0) {
  return new Promise((resolve, reject) => {
    if (redirects > 8) return reject(new Error(`Too many redirects: ${url}`));
    const lib = url.startsWith("https") ? https : http;
    const req = lib.get(
      url,
      {
        headers: {
          "User-Agent": UA,
          Accept: "image/*,application/json,*/*",
        },
        timeout: 45000,
      },
      (res) => {
        if (
          res.statusCode >= 300 &&
          res.statusCode < 400 &&
          res.headers.location
        ) {
          res.resume();
          return resolve(fetchBuffer(res.headers.location, redirects + 1));
        }
        if (res.statusCode !== 200) {
          res.resume();
          return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
        }
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => resolve(Buffer.concat(chunks)));
      },
    );
    req.on("error", reject);
    req.on("timeout", () => {
      req.destroy();
      reject(new Error(`Timeout ${url}`));
    });
  });
}

async function downloadFile(url, dest) {
  const buf = await fetchBuffer(url);
  if (buf.length < 200) throw new Error(`Tiny file from ${url}`);
  fs.writeFileSync(dest, buf);
  return buf.length;
}

async function downloadJson(url) {
  const buf = await fetchBuffer(url);
  return JSON.parse(buf.toString("utf8"));
}

function findHeroFile(names) {
  const roots = [
    path.join(TMP, "HeroIcon", "HeroIcon"),
    path.join(TMP, "HeroIcon"),
  ];
  for (const root of roots) {
    if (!fs.existsSync(root)) continue;
    const files = fs.readdirSync(root);
    for (const name of names) {
      const hit = files.find(
        (f) => f.toLowerCase() === `${name.toLowerCase()}.png`,
      );
      if (hit) return path.join(root, hit);
      const loose = files.find((f) =>
        f.toLowerCase().startsWith(name.toLowerCase().replace(/['’]/g, "")),
      );
      if (loose) return path.join(root, loose);
    }
  }
  return null;
}

async function ensureHeroZip() {
  const zipPath = path.join(TMP, "HeroIcon.zip");
  if (fs.existsSync(path.join(TMP, "HeroIcon", "HeroIcon"))) return;
  ensureDir(TMP);
  if (!fs.existsSync(zipPath)) {
    console.log("Downloading NerveCheats HeroIcon.zip…");
    await downloadFile(
      "https://raw.githubusercontent.com/NerveCheats/MLBB-Scrapper/master/HeroIcon.zip",
      zipPath,
    );
  }
  console.log("Extracting HeroIcon.zip…");
  const out = path.join(TMP, "HeroIcon");
  ensureDir(out);
  try {
    execSync(
      `powershell -NoProfile -Command "Expand-Archive -LiteralPath '${zipPath}' -DestinationPath '${out}' -Force"`,
      { stdio: "inherit" },
    );
  } catch {
    // fallback: leave zip; CDN portraits used below
  }
}

async function loadHeroMeta() {
  const local = path.join(TMP, "hero-meta.json");
  if (fs.existsSync(local)) {
    return JSON.parse(fs.readFileSync(local, "utf8"));
  }
  console.log("Downloading p3hndrx hero-meta…");
  const meta = await downloadJson(
    "https://raw.githubusercontent.com/p3hndrx/MLBB-API/main/v1/hero-meta-final.json",
  );
  fs.writeFileSync(local, JSON.stringify(meta));
  return meta;
}

async function loadEquipment() {
  const local = path.join(TMP, "equipment.json");
  if (fs.existsSync(local)) {
    return JSON.parse(fs.readFileSync(local, "utf8"));
  }
  console.log("Downloading arena equipment catalog…");
  const meta = await downloadJson(
    "https://arena.rone.dev/api/academy/equipment?size=300&index=1&lang=en",
  );
  fs.writeFileSync(local, JSON.stringify(meta));
  return meta;
}

function unwrapIconUrl(url) {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.hostname.includes("wsrv.nl") && u.searchParams.get("url")) {
      return decodeURIComponent(u.searchParams.get("url"));
    }
  } catch {
    /* keep */
  }
  return url;
}

async function fetchHeroes() {
  ensureDir(HERO_OUT);
  await ensureHeroZip();
  let meta;
  try {
    meta = await loadHeroMeta();
  } catch (e) {
    console.warn("hero-meta unavailable:", e.message);
    meta = { data: [] };
  }

  const results = [];
  for (const hero of HEROES) {
    const dest = path.join(HERO_OUT, `${hero.id}.png`);
    let ok = false;
    let source = "";

    const local = findHeroFile(hero.names);
    if (local) {
      fs.copyFileSync(local, dest);
      ok = true;
      source = "HeroIcon.zip";
    }

    if (!ok) {
      const entry = (meta.data || []).find((h) => {
        const n = (h.hero_name || "").toLowerCase();
        const uid = (h.uid || "").toLowerCase();
        return (
          hero.names.some((x) => n === x.toLowerCase()) ||
          uid === hero.id ||
          uid === hero.id.replace("change", "change")
        );
      });
      const portrait = entry?.portrait;
      if (portrait) {
        try {
          await downloadFile(portrait, dest);
          ok = true;
          source = "MLBB-API portrait CDN";
        } catch (e) {
          console.warn(`CDN fail ${hero.id}:`, e.message);
        }
      }
    }

    // winrate.json fallback
    if (!ok) {
      try {
        const wrPath = path.join(TMP, "winrate.json");
        if (!fs.existsSync(wrPath)) {
          await downloadFile(
            "https://raw.githubusercontent.com/Pren7/MLBB-Winrate/refs/heads/main/winrate.json",
            wrPath,
          );
        }
        const wr = JSON.parse(fs.readFileSync(wrPath, "utf8"));
        const hit = wr.find((x) =>
          hero.names.some((n) => x.name.toLowerCase() === n.toLowerCase()),
        );
        if (hit?.icon) {
          await downloadFile(hit.icon, dest);
          ok = true;
          source = "MLBB-Winrate CDN";
        }
      } catch (e) {
        console.warn(`winrate fail ${hero.id}:`, e.message);
      }
    }

    const size = ok && fs.existsSync(dest) ? fs.statSync(dest).size : 0;
    results.push({ id: hero.id, ok, source, size, file: `${hero.id}.png` });
    console.log(
      ok
        ? `✓ hero ${hero.id} (${source}, ${size}b)`
        : `✗ hero ${hero.id} MISSING`,
    );
  }
  return results;
}

async function fetchItems() {
  ensureDir(ITEM_OUT);
  const eq = await loadEquipment();
  const records = eq.data?.records || [];
  const ITEMS = loadItemDefs();

  const results = [];
  for (const item of ITEMS) {
    const dest = path.join(ITEM_OUT, `${item.id}.png`);
    // Prefer exact enName match over fuzzy extra (avoid wrong blessing icon)
    let hit =
      records.find((r) => {
        const n = (r.data?.equipname || "").toLowerCase();
        return n === (item.enName || "").toLowerCase();
      }) ||
      records.find((r) => item.match((r.data?.equipname || "").toLowerCase()));

    let ok = false;
    let source = "";
    if (hit?.data?.equipicon) {
      const urls = [
        unwrapIconUrl(hit.data.equipicon),
        hit.data.equipicon,
      ].filter(Boolean);
      for (const url of urls) {
        try {
          await downloadFile(url, dest);
          ok = true;
          source = hit.data.equipname;
          break;
        } catch (e) {
          console.warn(`item ${item.id} url fail:`, e.message);
        }
      }
    }
    // Keep previous file if download failed but file exists
    if (!ok && fs.existsSync(dest) && fs.statSync(dest).size > 200) {
      ok = true;
      source = source || "cached";
    }
    const size = ok && fs.existsSync(dest) ? fs.statSync(dest).size : 0;
    results.push({
      id: item.id,
      ok,
      source,
      size,
      file: `${item.id}.png`,
      equipName: hit?.data?.equipname || item.enName || null,
    });
    console.log(
      ok
        ? `✓ item ${item.id} ← ${source} (${size}b)`
        : `✗ item ${item.id} MISSING`,
    );
  }
  return results;
}

async function main() {
  console.log("MLBB asset fetch →", ROOT);
  const heroes = await fetchHeroes();
  const items = await fetchItems();
  const manifest = {
    updatedAt: new Date().toISOString(),
    heroes,
    items,
    counts: {
      heroesOk: heroes.filter((h) => h.ok).length,
      heroesTotal: heroes.length,
      itemsOk: items.filter((i) => i.ok).length,
      itemsTotal: items.length,
    },
  };
  ensureDir(path.join(ROOT, "public", "images"));
  fs.writeFileSync(
    path.join(ROOT, "public", "images", "manifest.json"),
    JSON.stringify(manifest, null, 2),
  );
  console.log("\nDone:", manifest.counts);
  if (
    manifest.counts.heroesOk < manifest.counts.heroesTotal ||
    manifest.counts.itemsOk < manifest.counts.itemsTotal
  ) {
    process.exitCode = 1;
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
