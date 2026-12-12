/**
 * CRITICAL: replace LoL map + fake neon emblems with MLBB-only assets.
 * Map: high-res Land of Dawn tactical schematic (lanes Опыт/Мид/Золото, Turtle/Lord).
 * Emblems/talents: Moonton art from mobile-legends.fandom.com (Referer required).
 */
import fs from "node:fs";
import path from "node:path";
import https from "node:https";
import http from "node:http";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const EMBLEM_OUT = path.join(ROOT, "public", "images", "emblems");
const MAP_OUT = path.join(ROOT, "public", "images", "map");
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
const FANDOM_REF = "https://mobile-legends.fandom.com/";

const FANDOM = (file) =>
  `https://static.wikia.nocookie.net/mobile-legends/images/${file}/revision/latest`;

/** Role emblems — classic in-game circular icons (Fandom). */
const ROLE_EMBLEMS = {
  assassin: FANDOM("3/3a/Assassin_Emblem.png"),
  mage: FANDOM("4/44/Mage_Emblem.png"),
  tank: FANDOM("2/23/Tank_Emblem.png"),
  fighter: FANDOM("7/7b/Fighter_Emblem.png"),
  support: FANDOM("4/47/Support_Emblem.png"),
  marksman: FANDOM("3/3c/Marksman_Emblem.png"),
  phys_common: FANDOM("7/7f/Basic_Common_Emblem.png"),
  magic_common: FANDOM("7/7f/Basic_Common_Emblem.png"),
  universal: FANDOM("7/7f/Basic_Common_Emblem.png"),
};

/** Talent perk icons — official Emblem System art (Fandom). */
const TALENTS = {
  t1_thrill: FANDOM("2/2e/Thrill.png"),
  t1_swift: FANDOM("0/00/Swift.png"),
  t1_vitality: FANDOM("b/be/Vitality.png"),
  t1_firmness: FANDOM("b/b9/Firmness.png"),
  t1_fatal: FANDOM("5/5e/Fatal.png"),
  t1_agility: FANDOM("1/14/Agility.png"),
  t1_breadth: FANDOM("3/32/Inspire_%28Talent%29.png"),
  t1_magic_resist: FANDOM("2/26/Life_Drain.png"),
  t2_invasion: FANDOM("3/38/Rupture.png"),
  t2_festival: FANDOM("0/0c/Festival_of_Blood.png"),
  t2_weapons: FANDOM("3/33/Weapon_Master_%28Talent%29.png"),
  t2_lethal: FANDOM("8/85/Master_Assassin.png"),
  t2_bargain: FANDOM("6/69/Bargain_Hunter.png"),
  t2_pull: FANDOM("6/69/Pull_Yourself_Together.png"),
  t2_focus: FANDOM("3/32/Inspire_%28Talent%29.png"),
  t2_backbone: FANDOM("9/99/Tenacity.png"),
  t3_killing_spree: FANDOM("b/be/Killing_Spree.png"),
  t3_weakness: FANDOM("2/28/Weakness_Finder.png"),
  t3_immobilize: FANDOM("7/74/Concussive_Blast.png"),
  t3_quantum: FANDOM("9/9b/Quantum_Charge.png"),
  t3_brave: FANDOM("f/fd/Brave_Smite.png"),
  t3_focus_fire: FANDOM("3/3c/Focusing_Mark.png"),
  t3_impure: FANDOM("b/b5/Impure_Rage.png"),
  t3_lethal_ignition: FANDOM("c/ce/Lethal_Ignition.png"),
};

const SOURCES = {
  map: "generated MLBB Land of Dawn tactical schematic (Опыт/Мид/Золото + Turtle/Lord)",
  emblems: "https://mobile-legends.fandom.com/ (Assassin_Emblem.png, Basic_Common_Emblem.png, …)",
  talents: "https://mobile-legends.fandom.com/ (Thrill.png, Killing_Spree.png, …)",
};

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
          Referer: FANDOM_REF,
          Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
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

async function upscaleToPng(buf, dest, size = 256) {
  await sharp(buf)
    .resize(size, size, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
      kernel: sharp.kernel.lanczos3,
    })
    .png({ compressionLevel: 9 })
    .toFile(dest);
}

/** Distinctly MLBB Land of Dawn — NOT Summoner's Rift. */
function landOfDawnSvg(size = 1400) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1000 1000">
  <defs>
    <linearGradient id="terrain" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0%" stop-color="#0a2a18"/>
      <stop offset="40%" stop-color="#123825"/>
      <stop offset="100%" stop-color="#1a1420"/>
    </linearGradient>
    <linearGradient id="river" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0%" stop-color="#0e7490"/>
      <stop offset="50%" stop-color="#155e75"/>
      <stop offset="100%" stop-color="#0891b2"/>
    </linearGradient>
    <radialGradient id="blueBase" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#7dd3fc"/>
      <stop offset="55%" stop-color="#0284c7"/>
      <stop offset="100%" stop-color="#0c4a6e"/>
    </radialGradient>
    <radialGradient id="redBase" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fda4af"/>
      <stop offset="55%" stop-color="#e11d48"/>
      <stop offset="100%" stop-color="#7f1d1d"/>
    </radialGradient>
    <filter id="soft"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-opacity="0.45"/></filter>
  </defs>

  <rect width="1000" height="1000" fill="#061018"/>
  <!-- Diamond battlefield frame (classic MLBB orientation) -->
  <polygon points="500,40 960,500 500,960 40,500" fill="url(#terrain)" stroke="#34d399" stroke-width="4" opacity="0.98"/>
  <polygon points="500,70 920,500 500,930 80,500" fill="none" stroke="#134e4a" stroke-width="2" opacity="0.7"/>

  <!-- Jungle canopy blobs -->
  <g opacity="0.45" fill="#14532d">
    <ellipse cx="280" cy="360" rx="70" ry="55"/>
    <ellipse cx="320" cy="520" rx="60" ry="50"/>
    <ellipse cx="220" cy="620" rx="55" ry="45"/>
    <ellipse cx="720" cy="640" rx="70" ry="55"/>
    <ellipse cx="680" cy="480" rx="60" ry="50"/>
    <ellipse cx="780" cy="380" rx="55" ry="45"/>
    <ellipse cx="500" cy="240" rx="50" ry="40"/>
    <ellipse cx="500" cy="760" rx="50" ry="40"/>
  </g>

  <!-- River diagonal (MLBB) -->
  <path d="M 120 720 Q 320 580 500 500 Q 680 420 880 280" fill="none" stroke="url(#river)" stroke-width="78" stroke-linecap="round" opacity="0.92"/>
  <path d="M 120 720 Q 320 580 500 500 Q 680 420 880 280" fill="none" stroke="#67e8f9" stroke-width="6" opacity="0.35"/>

  <!-- Lanes -->
  <g stroke="#d6d3d1" stroke-linecap="round" opacity="0.55">
    <!-- EXP (top-left from blue) -->
    <path d="M 180 780 L 260 520 L 340 280" stroke-width="28" fill="none"/>
    <!-- MID -->
    <path d="M 220 780 L 780 220" stroke-width="30" fill="none"/>
    <!-- GOLD (bottom-right from blue) -->
    <path d="M 280 860 L 560 700 L 760 420" stroke-width="28" fill="none"/>
  </g>

  <!-- Bases: MLBB crystal pads (not LoL nexus wells) -->
  <g filter="url(#soft)">
    <circle cx="170" cy="830" r="78" fill="url(#blueBase)" stroke="#e0f2fe" stroke-width="5"/>
    <circle cx="170" cy="830" r="28" fill="#f0f9ff" opacity="0.95"/>
    <polygon points="170,800 186,838 154,838" fill="#0284c7"/>
    <circle cx="830" cy="170" r="78" fill="url(#redBase)" stroke="#ffe4e6" stroke-width="5"/>
    <circle cx="830" cy="170" r="28" fill="#fff1f2" opacity="0.95"/>
    <polygon points="830,140 846,178 814,178" fill="#be123c"/>
  </g>

  <!-- Towers -->
  <g>
    ${[
      [250, 720, "#38bdf8"],
      [300, 600, "#38bdf8"],
      [360, 480, "#38bdf8"],
      [300, 800, "#38bdf8"],
      [420, 740, "#38bdf8"],
      [480, 640, "#38bdf8"],
      [750, 280, "#f87171"],
      [700, 400, "#f87171"],
      [640, 520, "#f87171"],
      [700, 200, "#f87171"],
      [580, 260, "#f87171"],
      [520, 360, "#f87171"],
    ]
      .map(
        ([x, y, c]) =>
          `<rect x="${x - 10}" y="${y - 22}" width="20" height="44" rx="4" fill="${c}" stroke="#fff" stroke-width="2" opacity="0.9"/>`,
      )
      .join("")}
  </g>

  <!-- Turtle pit (lower river) + Lord pit (upper river) — MLBB naming -->
  <ellipse cx="600" cy="420" rx="58" ry="42" fill="#064e3b" stroke="#34d399" stroke-width="5"/>
  <text x="600" y="426" text-anchor="middle" font-family="Segoe UI, Arial" font-size="22" font-weight="700" fill="#a7f3d0">ЧЕРЕПАХА</text>
  <ellipse cx="400" cy="580" rx="58" ry="42" fill="#3b0764" stroke="#c4b5fd" stroke-width="5"/>
  <text x="400" y="586" text-anchor="middle" font-family="Segoe UI, Arial" font-size="22" font-weight="700" fill="#ddd6fe">ЛОРД</text>

  <!-- Buff camps -->
  <circle cx="300" cy="600" r="32" fill="#1d4ed8" stroke="#93c5fd" stroke-width="4"/>
  <text x="300" y="606" text-anchor="middle" font-family="Segoe UI, Arial" font-size="16" font-weight="700" fill="#eff6ff">СИНИЙ</text>
  <circle cx="380" cy="740" r="32" fill="#b91c1c" stroke="#fca5a5" stroke-width="4"/>
  <text x="380" y="746" text-anchor="middle" font-family="Segoe UI, Arial" font-size="16" font-weight="700" fill="#fef2f2">КРАСНЫЙ</text>
  <circle cx="700" cy="400" r="32" fill="#1d4ed8" stroke="#93c5fd" stroke-width="4"/>
  <text x="700" y="406" text-anchor="middle" font-family="Segoe UI, Arial" font-size="14" font-weight="700" fill="#eff6ff">СИНИЙ</text>
  <circle cx="620" cy="260" r="32" fill="#b91c1c" stroke="#fca5a5" stroke-width="4"/>
  <text x="620" y="266" text-anchor="middle" font-family="Segoe UI, Arial" font-size="14" font-weight="700" fill="#fef2f2">КРАСНЫЙ</text>

  <!-- Lane labels — MLBB RU client names -->
  <g font-family="Segoe UI, Arial" font-weight="800" fill="#f8fafc" stroke="#0B1220" stroke-width="4" paint-order="stroke">
    <text x="210" y="420" font-size="28" transform="rotate(-55 210 420)">ОПЫТ</text>
    <text x="470" y="470" font-size="30" transform="rotate(-45 470 470)">МИД</text>
    <text x="700" y="700" font-size="28" transform="rotate(-25 700 700)">ЗОЛОТО</text>
  </g>

  <text x="500" y="36" text-anchor="middle" font-family="Segoe UI, Arial" font-size="20" font-weight="700" fill="#67e8f9" letter-spacing="3">MOBILE LEGENDS · ЗЕМЛЯ РАССВЕТА · ТАКТИЧЕСКАЯ СХЕМА</text>
  <text x="500" y="990" text-anchor="middle" font-family="Segoe UI, Arial" font-size="14" fill="#64748b">NOT League of Legends · Land of Dawn battlefield schematic</text>
</svg>`;
}

async function writeLandOfDawnMap() {
  ensureDir(MAP_OUT);
  const svg = landOfDawnSvg(1600);
  const svgPath = path.join(MAP_OUT, "land_of_dawn.svg");
  // SVG stays as ultra-fallback schematic only
  fs.writeFileSync(svgPath, svg);

  const jpgPath = path.join(MAP_OUT, "land_of_dawn.jpg");
  const webpPath = path.join(MAP_OUT, "land_of_dawn.webp");
  const pngPath = path.join(MAP_OUT, "land_of_dawn.png");
  const note = path.join(MAP_OUT, "README.txt");

  // Never overwrite a real isometric photo with the neon schematic
  const hasPhoto =
    fs.existsSync(jpgPath) &&
    fs.statSync(jpgPath).size > 350_000 &&
    fs.existsSync(note) &&
    /isometric|Sanctum|in-game|фото/i.test(fs.readFileSync(note, "utf8"));

  if (hasPhoto) {
    console.log(
      `✓ map land_of_dawn.jpg preserved isometric photo (${fs.statSync(jpgPath).size}b); svg fallback refreshed`,
    );
    return { jpgPath, size: fs.statSync(jpgPath).size };
  }

  for (const p of [jpgPath, webpPath, pngPath]) {
    if (fs.existsSync(p)) fs.unlinkSync(p);
  }

  await sharp(Buffer.from(svg))
    .jpeg({ quality: 92, mozjpeg: true })
    .toFile(jpgPath);
  await sharp(Buffer.from(svg)).webp({ quality: 90 }).toFile(webpPath);
  await sharp(Buffer.from(svg)).png().toFile(pngPath);

  fs.writeFileSync(
    note,
    [
      "land_of_dawn.* — MLBB Land of Dawn FALLBACK schematic (NOT League of Legends).",
      "Prefer isometric in-game / Sanctum Island photo when available.",
      "Lanes: Опыт / Мид / Золото. Objectives: Черепаха / Лорд.",
      `Generated: ${new Date().toISOString()}`,
      "Source: scripts/fetch-mlbb-visuals.mjs (diamond MLBB geometry).",
      "",
    ].join("\n"),
  );

  console.log(
    `✓ map land_of_dawn.jpg schematic fallback (${fs.statSync(jpgPath).size}b) + webp/png/svg`,
  );
  return { jpgPath, size: fs.statSync(jpgPath).size };
}

async function fetchAndUpscale(id, url, outDir, size = 256) {
  const dest = path.join(outDir, `${id}.png`);
  const buf = await fetchBuffer(url);
  if (buf.length < 400) throw new Error(`tiny ${id}`);
  await upscaleToPng(buf, dest, size);
  // remove leftover fake SVG stubs for same id
  const svgStub = path.join(outDir, `${id}.svg`);
  if (fs.existsSync(svgStub)) fs.unlinkSync(svgStub);
  console.log(`✓ ${id}.png (${fs.statSync(dest).size}b ← fandom)`);
  return dest;
}

async function main() {
  console.log("MLBB visuals fix →", ROOT);
  ensureDir(EMBLEM_OUT);

  const map = await writeLandOfDawnMap();

  const emblemResults = [];
  for (const [id, url] of Object.entries(ROLE_EMBLEMS)) {
    try {
      await fetchAndUpscale(id, url, EMBLEM_OUT, 256);
      emblemResults.push({ id, ok: true, source: "fandom" });
    } catch (e) {
      console.warn(`✗ emblem ${id}:`, e.message);
      emblemResults.push({ id, ok: false, error: e.message });
    }
  }

  const talentResults = [];
  for (const [id, url] of Object.entries(TALENTS)) {
    try {
      await fetchAndUpscale(id, url, EMBLEM_OUT, 192);
      talentResults.push({ id, ok: true, source: "fandom" });
    } catch (e) {
      console.warn(`✗ talent ${id}:`, e.message);
      talentResults.push({ id, ok: false, error: e.message });
    }
  }

  // Purge leftover neon SVG talent stubs if PNG exists
  for (const f of fs.readdirSync(EMBLEM_OUT)) {
    if (!f.endsWith(".svg")) continue;
    const png = path.join(EMBLEM_OUT, f.replace(/\.svg$/, ".png"));
    if (fs.existsSync(png)) {
      fs.unlinkSync(path.join(EMBLEM_OUT, f));
      console.log(`removed stub ${f}`);
    }
  }

  const manifest = {
    updatedAt: new Date().toISOString(),
    sources: SOURCES,
    map: {
      file: "land_of_dawn.jpg",
      size: map.size,
      note: "MLBB schematic — LoL Summoner's Rift removed",
    },
    emblems: emblemResults,
    talents: talentResults,
  };
  fs.writeFileSync(
    path.join(ROOT, "public", "images", "mlbb-visuals-manifest.json"),
    JSON.stringify(manifest, null, 2),
  );
  console.log("\nDone.", {
    emblemsOk: emblemResults.filter((x) => x.ok).length,
    talentsOk: talentResults.filter((x) => x.ok).length,
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
