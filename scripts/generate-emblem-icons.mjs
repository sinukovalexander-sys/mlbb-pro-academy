/**
 * Crafts MLBB-style circular talent icons + keeps role emblem PNG fallbacks.
 * Emblem role PNGs prefer mlbb.fans CDN; talents are game-style SVG glyphs
 * (no gray T1 text stubs).
 */
import fs from "node:fs";
import path from "node:path";
import https from "node:https";
import http from "node:http";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "public", "images", "emblems");
const MAP_OUT = path.join(ROOT, "public", "images", "map");
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

const ROLE_EMBLEMS = {
  marksman: "https://mlbb.fans/images/emblems/marksman.png",
  assassin: "https://mlbb.fans/images/emblems/assassin.png",
  tank: "https://mlbb.fans/images/emblems/tank.png",
  mage: "https://mlbb.fans/images/emblems/mage.png",
  fighter: "https://mlbb.fans/images/emblems/fighter.png",
  support: "https://mlbb.fans/images/emblems/support.png",
  universal: "https://mlbb.fans/images/emblems/universal.png",
};

/** id → { ring, glow, glyph paths (SVG inner), label } */
const TALENTS = {
  t1_thrill: {
    ring: "#f59e0b",
    glow: "#fbbf24",
    bg: "#1c1205",
    glyph: `<path d="M64 22 L72 48 L98 48 L78 64 L86 90 L64 74 L42 90 L50 64 L30 48 L56 48 Z" fill="#fbbf24" stroke="#fde68a" stroke-width="2"/>`,
  },
  t1_agility: {
    ring: "#38bdf8",
    glow: "#7dd3fc",
    bg: "#061018",
    glyph: `<path d="M40 70 L64 28 L88 70" fill="none" stroke="#7dd3fc" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="64" cy="78" r="8" fill="#38bdf8"/>`,
  },
  t1_vitality: {
    ring: "#34d399",
    glow: "#6ee7b7",
    bg: "#06140f",
    glyph: `<path d="M64 30 C64 30 42 44 42 64 C42 78 64 90 64 90 C64 90 86 78 86 64 C86 44 64 30 64 30 Z" fill="#34d399" stroke="#a7f3d0" stroke-width="3"/><path d="M64 48 V72 M52 60 H76" stroke="#064e3b" stroke-width="5" stroke-linecap="round"/>`,
  },
  t1_firmness: {
    ring: "#94a3b8",
    glow: "#cbd5e1",
    bg: "#0b1220",
    glyph: `<path d="M64 26 L92 40 V62 C92 78 78 90 64 96 C50 90 36 78 36 62 V40 Z" fill="#64748b" stroke="#e2e8f0" stroke-width="3"/><path d="M52 58 L60 66 L78 48" fill="none" stroke="#f8fafc" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  t1_magic_resist: {
    ring: "#a78bfa",
    glow: "#c4b5fd",
    bg: "#12081f",
    glyph: `<circle cx="64" cy="64" r="28" fill="none" stroke="#c4b5fd" stroke-width="6"/><path d="M64 40 L78 72 H50 Z" fill="#8b5cf6" stroke="#ddd6fe" stroke-width="2"/>`,
  },
  t1_fatal: {
    ring: "#f43f5e",
    glow: "#fb7185",
    bg: "#1a060c",
    glyph: `<path d="M36 70 L64 28 L92 70 L80 70 L64 48 L48 70 Z" fill="#fb7185" stroke="#fecdd3" stroke-width="2"/><rect x="58" y="70" width="12" height="22" rx="2" fill="#fda4af"/>`,
  },
  t1_breadth: {
    ring: "#60a5fa",
    glow: "#93c5fd",
    bg: "#07101c",
    glyph: `<ellipse cx="64" cy="64" rx="30" ry="18" fill="none" stroke="#93c5fd" stroke-width="5"/><circle cx="64" cy="64" r="10" fill="#3b82f6"/><path d="M34 64 H94" stroke="#bfdbfe" stroke-width="3" opacity="0.7"/>`,
  },
  t1_swift: {
    ring: "#22d3ee",
    glow: "#67e8f9",
    bg: "#041416",
    glyph: `<path d="M30 64 L58 40 L58 54 L98 54 L98 74 L58 74 L58 88 Z" fill="#22d3ee" stroke="#a5f3fc" stroke-width="2"/>`,
  },
  t2_invasion: {
    ring: "#f97316",
    glow: "#fdba74",
    bg: "#1a0c04",
    glyph: `<path d="M40 88 L64 28 L88 88" fill="none" stroke="#fdba74" stroke-width="7" stroke-linecap="round"/><circle cx="64" cy="52" r="10" fill="#ea580c"/>`,
  },
  t2_festival: {
    ring: "#ef4444",
    glow: "#fca5a5",
    bg: "#1a0606",
    glyph: `<path d="M64 28 C48 28 38 44 38 58 C38 78 64 96 64 96 C64 96 90 78 90 58 C90 44 80 28 64 28 Z" fill="#ef4444"/><path d="M52 58 C52 48 76 48 76 58 C76 68 64 74 64 74 C64 74 52 68 52 58 Z" fill="#7f1d1d"/>`,
  },
  t2_weapons: {
    ring: "#eab308",
    glow: "#fde047",
    bg: "#161204",
    glyph: `<rect x="30" y="58" width="68" height="14" rx="3" fill="#ca8a04" stroke="#fef08a" stroke-width="2"/><path d="M48 58 V44 H80 V58" fill="#a16207"/><circle cx="64" cy="78" r="6" fill="#fde047"/>`,
  },
  t2_lethal: {
    ring: "#f43f5e",
    glow: "#fda4af",
    bg: "#18060a",
    glyph: `<path d="M64 24 L74 52 L104 52 L80 70 L90 98 L64 80 L38 98 L48 70 L24 52 L54 52 Z" fill="#e11d48" stroke="#fecdd3" stroke-width="2"/>`,
  },
  t2_bargain: {
    ring: "#fbbf24",
    glow: "#fde68a",
    bg: "#161106",
    glyph: `<circle cx="64" cy="64" r="28" fill="#ca8a04" stroke="#fef3c7" stroke-width="4"/><text x="64" y="74" text-anchor="middle" font-family="Segoe UI, Arial" font-size="36" font-weight="700" fill="#fffbeb">$</text>`,
  },
  t2_pull: {
    ring: "#818cf8",
    glow: "#a5b4fc",
    bg: "#0c0a1c",
    glyph: `<circle cx="64" cy="64" r="10" fill="#6366f1"/><path d="M64 34 V48 M64 80 V94 M34 64 H48 M80 64 H94" stroke="#c7d2fe" stroke-width="6" stroke-linecap="round"/><path d="M44 44 L54 54 M84 44 L74 54 M44 84 L54 74 M84 84 L74 74" stroke="#a5b4fc" stroke-width="5" stroke-linecap="round"/>`,
  },
  t2_focus: {
    ring: "#38bdf8",
    glow: "#7dd3fc",
    bg: "#061018",
    glyph: `<circle cx="64" cy="64" r="26" fill="none" stroke="#7dd3fc" stroke-width="5"/><circle cx="64" cy="64" r="12" fill="none" stroke="#bae6fd" stroke-width="4"/><circle cx="64" cy="64" r="5" fill="#38bdf8"/>`,
  },
  t2_backbone: {
    ring: "#94a3b8",
    glow: "#e2e8f0",
    bg: "#0b1220",
    glyph: `<path d="M64 28 C78 40 86 52 86 68 C86 84 76 94 64 100 C52 94 42 84 42 68 C42 52 50 40 64 28 Z" fill="#475569" stroke="#cbd5e1" stroke-width="3"/><path d="M56 52 H72 M56 64 H72 M56 76 H72" stroke="#f1f5f9" stroke-width="4" stroke-linecap="round"/>`,
  },
  t3_killing_spree: {
    ring: "#f43f5e",
    glow: "#fb7185",
    bg: "#1a050a",
    glyph: `<path d="M40 86 L64 30 L88 86 Z" fill="#be123c" stroke="#fecdd3" stroke-width="3"/><circle cx="52" cy="48" r="7" fill="#fda4af"/><circle cx="76" cy="48" r="7" fill="#fda4af"/><path d="M48 70 H80" stroke="#fff1f2" stroke-width="4" stroke-linecap="round"/>`,
  },
  t3_weakness: {
    ring: "#fb7185",
    glow: "#fecdd3",
    bg: "#1a0810",
    glyph: `<circle cx="64" cy="58" r="22" fill="none" stroke="#fb7185" stroke-width="5"/><path d="M50 58 H78 M64 44 V72" stroke="#fecdd3" stroke-width="5" stroke-linecap="round"/><path d="M64 82 L56 96 H72 Z" fill="#e11d48"/>`,
  },
  t3_immobilize: {
    ring: "#a78bfa",
    glow: "#ddd6fe",
    bg: "#12081f",
    glyph: `<rect x="40" y="40" width="48" height="48" rx="8" fill="none" stroke="#c4b5fd" stroke-width="6"/><path d="M52 64 H76 M64 52 V76" stroke="#8b5cf6" stroke-width="6" stroke-linecap="round"/>`,
  },
  t3_quantum: {
    ring: "#22d3ee",
    glow: "#a5f3fc",
    bg: "#041416",
    glyph: `<ellipse cx="64" cy="64" rx="32" ry="14" fill="none" stroke="#67e8f9" stroke-width="4" transform="rotate(30 64 64)"/><ellipse cx="64" cy="64" rx="32" ry="14" fill="none" stroke="#22d3ee" stroke-width="4" transform="rotate(-30 64 64)"/><circle cx="64" cy="64" r="8" fill="#ecfeff"/>`,
  },
  t3_brave: {
    ring: "#f59e0b",
    glow: "#fde68a",
    bg: "#1a1204",
    glyph: `<path d="M64 26 L86 38 V58 C86 76 74 90 64 98 C54 90 42 76 42 58 V38 Z" fill="#d97706" stroke="#fef3c7" stroke-width="3"/><path d="M64 44 V72 M52 56 H76" stroke="#fffbeb" stroke-width="5" stroke-linecap="round"/>`,
  },
  t3_focus_fire: {
    ring: "#38bdf8",
    glow: "#bae6fd",
    bg: "#061018",
    glyph: `<circle cx="64" cy="64" r="8" fill="#0ea5e9"/><path d="M64 30 V48 M64 80 V98 M30 64 H48 M80 64 H98" stroke="#7dd3fc" stroke-width="6" stroke-linecap="round"/><path d="M42 42 L52 52 M86 42 L76 52 M42 86 L52 76 M86 86 L76 76" stroke="#bae6fd" stroke-width="5" stroke-linecap="round"/>`,
  },
  t3_impure: {
    ring: "#c084fc",
    glow: "#e9d5ff",
    bg: "#14081c",
    glyph: `<path d="M64 28 C80 40 90 52 86 72 C82 90 70 96 64 100 C58 96 46 90 42 72 C38 52 48 40 64 28 Z" fill="#7e22ce" stroke="#e9d5ff" stroke-width="3"/><circle cx="64" cy="64" r="12" fill="#f0abfc" opacity="0.85"/>`,
  },
  t3_lethal_ignition: {
    ring: "#f97316",
    glow: "#fdba74",
    bg: "#1a0c04",
    glyph: `<path d="M64 24 C58 44 78 48 70 68 C66 78 58 82 64 98 C70 82 84 74 78 54 C74 42 70 36 64 24 Z" fill="#ea580c" stroke="#ffedd5" stroke-width="2"/><path d="M48 70 C52 58 60 56 58 44" fill="none" stroke="#fb923c" stroke-width="5" stroke-linecap="round"/>`,
  },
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
      { headers: { "User-Agent": UA, Accept: "image/*,*/*" }, timeout: 45000 },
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

function talentSvg(def) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128" role="img">
  <defs>
    <radialGradient id="bg" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="${def.glow}" stop-opacity="0.35"/>
      <stop offset="55%" stop-color="${def.bg}" stop-opacity="1"/>
      <stop offset="100%" stop-color="#020617" stop-opacity="1"/>
    </radialGradient>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="${def.glow}" flood-opacity="0.55"/>
    </filter>
  </defs>
  <circle cx="64" cy="64" r="58" fill="url(#bg)" stroke="${def.ring}" stroke-width="5"/>
  <circle cx="64" cy="64" r="50" fill="none" stroke="${def.glow}" stroke-width="1.5" opacity="0.55"/>
  <g filter="url(#soft)">${def.glyph}</g>
</svg>
`;
}

async function downloadRoleEmblems() {
  ensureDir(OUT);
  for (const [id, url] of Object.entries(ROLE_EMBLEMS)) {
    const dest = path.join(OUT, `${id}.png`);
    try {
      const buf = await fetchBuffer(url);
      if (buf.length < 500) throw new Error("tiny");
      fs.writeFileSync(dest, buf);
      console.log(`✓ emblem ${id}.png (${buf.length}b)`);
    } catch (e) {
      console.warn(`✗ emblem ${id}: ${e.message} (keeping existing if any)`);
    }
  }
  // Common phys/magic share universal art with distinct filenames for data ids
  const uni = path.join(OUT, "universal.png");
  if (fs.existsSync(uni)) {
    fs.copyFileSync(uni, path.join(OUT, "phys_common.png"));
    fs.copyFileSync(uni, path.join(OUT, "magic_common.png"));
  }
}

function writeTalents() {
  ensureDir(OUT);
  for (const [id, def] of Object.entries(TALENTS)) {
    const dest = path.join(OUT, `${id}.svg`);
    fs.writeFileSync(dest, talentSvg(def));
    console.log(`✓ talent ${id}.svg`);
  }
}

function ensureMapPlaceholderNote() {
  ensureDir(MAP_OUT);
  const note = path.join(MAP_OUT, "README.txt");
  if (!fs.existsSync(path.join(MAP_OUT, "land_of_dawn.jpg"))) {
    fs.writeFileSync(
      note,
      "Place land_of_dawn.jpg here (top-down Land of Dawn). TacticalMap falls back to detailed SVG if missing.\n",
    );
  }
}

async function main() {
  console.log("Emblem/talent craft →", OUT);
  await downloadRoleEmblems();
  writeTalents();
  ensureMapPlaceholderNote();
  console.log("Done.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
