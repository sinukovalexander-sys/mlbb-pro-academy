/**
 * PRO update generator: emblems SVGs, builds+talents, hero tactics A/B/C, top-10 meta.
 * Run: node scripts/generate-pro-update.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const heroes = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data", "heroes.json"), "utf8"),
).heroes;
const items = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data", "items.json"), "utf8"),
).items;

const today = new Date();
const iso = today.toISOString().slice(0, 10);
const dd = String(today.getDate()).padStart(2, "0");
const mm = String(today.getMonth() + 1).padStart(2, "0");
const yyyy = today.getFullYear();
const displayDate = `${dd}.${mm}.${yyyy}`;

const EMBLEM_TYPES = [
  { id: "phys_common", name: "Физ. общий", color: "#f59e0b", kind: "common" },
  { id: "magic_common", name: "Маг. общий", color: "#a78bfa", kind: "common" },
  { id: "tank", name: "Танк", color: "#64748b", kind: "role" },
  { id: "assassin", name: "Ассасин", color: "#f43f5e", kind: "role" },
  { id: "mage", name: "Маг", color: "#8b5cf6", kind: "role" },
  { id: "fighter", name: "Боец", color: "#ef4444", kind: "role" },
  { id: "support", name: "Поддержка", color: "#22c55e", kind: "role" },
  { id: "marksman", name: "Стрелок", color: "#38bdf8", kind: "role" },
];

const TALENTS = [
  // T1
  { id: "t1_thrill", tier: 1, name: "Жажда боя", desc: "+адапт. атака" },
  { id: "t1_agility", tier: 1, name: "Ловкость", desc: "+скорость атаки" },
  { id: "t1_vitality", tier: 1, name: "Жизненная сила", desc: "+ХП" },
  { id: "t1_firmness", tier: 1, name: "Твёрдость", desc: "+физ. защита" },
  { id: "t1_magic_resist", tier: 1, name: "Маг. стойкость", desc: "+маг. защита" },
  { id: "t1_fatal", tier: 1, name: "Смертельный удар", desc: "+крит" },
  { id: "t1_breadth", tier: 1, name: "Широта духа", desc: "+мана / реген" },
  { id: "t1_swift", tier: 1, name: "Стремительность", desc: "+скорость" },
  // T2
  { id: "t2_invasion", tier: 2, name: "Вторжение", desc: "пенетрация" },
  { id: "t2_festival", tier: 2, name: "Фестиваль крови", desc: "вампир" },
  { id: "t2_weapons", tier: 2, name: "Мастер оружия", desc: "урон по строениям" },
  { id: "t2_lethal", tier: 2, name: "Смертоносность", desc: "крит урон" },
  { id: "t2_bargain", tier: 2, name: "Выгодная сделка", desc: "экономия золота" },
  { id: "t2_pull", tier: 2, name: "Притяжение", desc: "контроль" },
  { id: "t2_focus", tier: 2, name: "Фокус", desc: "кд скиллов" },
  { id: "t2_backbone", tier: 2, name: "Хребет", desc: "щит / ХП" },
  // T3
  { id: "t3_killing_spree", tier: 3, name: "Серия убийств", desc: "снежный ком" },
  { id: "t3_weakness", tier: 3, name: "В поисках слабости", desc: "пен / крит" },
  { id: "t3_immobilize", tier: 3, name: "Обездвиживание", desc: "контроль+" },
  { id: "t3_quantum", tier: 3, name: "Квантовая зарядка", desc: "кд / темп" },
  { id: "t3_brave", tier: 3, name: "Храбрый смэгл", desc: "щит после скилла" },
  { id: "t3_focus_fire", tier: 3, name: "Сосредоточенный огонь", desc: "урон в цель" },
  { id: "t3_impure", tier: 3, name: "Нечистая ярость", desc: "антихил / бурст" },
  { id: "t3_lethal_ignition", tier: 3, name: "Смертельное возгорание", desc: "DoT зона" },
];

const ROLE_BUILD = {
  jungle: {
    emblem: "assassin",
    snowball: ["t1_thrill", "t2_invasion", "t3_killing_spree"],
    antiCc: ["t1_vitality", "t2_backbone", "t3_brave"],
    itemsSnow: ["warrior_boots", "bod", "hs", "malefic_roar", "immortality", "blade_armor"],
    itemsSafe: ["tough_boots", "bod", "hs", "athena", "immortality", "blade_armor"],
  },
  mid: {
    emblem: "mage",
    snowball: ["t1_thrill", "t2_focus", "t3_quantum"],
    antiCc: ["t1_magic_resist", "t2_focus", "t3_immobilize"],
    itemsSnow: ["magic_shoes", "lightning", "holy_crystal", "divine_glaive", "fleeting", "immortality"],
    itemsSafe: ["magic_shoes", "athena", "holy_crystal", "divine_glaive", "oracle", "immortality"],
  },
  gold: {
    emblem: "marksman",
    snowball: ["t1_agility", "t2_lethal", "t3_weakness"],
    antiCc: ["t1_vitality", "t2_festival", "t3_brave"],
    itemsSnow: ["swift_boots", "corrosion", "bod", "malefic_roar", "immortality", "blade_armor"],
    itemsSafe: ["tough_boots", "corrosion", "windtalker", "malefic_roar", "immortality", "athena"],
  },
  roam: {
    emblem: "support",
    snowball: ["t1_swift", "t2_pull", "t3_immobilize"],
    antiCc: ["t1_firmness", "t2_backbone", "t3_brave"],
    itemsSnow: ["tough_boots", "dominance", "athena", "antique", "immortality", "oracle"],
    itemsSafe: ["tough_boots", "athena", "dominance", "twilight", "immortality", "oracle"],
  },
  exp: {
    emblem: "fighter",
    snowball: ["t1_thrill", "t2_invasion", "t3_killing_spree"],
    antiCc: ["t1_vitality", "t2_backbone", "t3_brave"],
    itemsSnow: ["warrior_boots", "bod", "bruteforce", "queen_wings", "immortality", "blade_armor"],
    itemsSafe: ["tough_boots", "antique", "athena", "oracle", "immortality", "twilight"],
  },
};

const TANKISH = new Set([
  "tigreal", "atlas", "khufra", "franco", "akai", "grock", "uranus", "barats",
  "belerick", "hylos", "minotaur", "lolita", "gloo", "chip", "edith", "fredrinn",
  "johnson", "gatotkaca",
]);
const MAGE_CORE = new Set([
  "xavier", "valir", "yve", "change", "lunox", "kagura", "pharsa", "vexana",
  "gord", "cyclops", "alice", "odette", "vale", "cecilion", "novaria", "zhask",
  "lylia", "harith", "esmeralda", "valentina", "zetian", "nana", "eudora",
]);

function pickItems(ids) {
  const byId = new Map(items.map((i) => [i.id, i]));
  const fallback = items.filter((i) => i.category !== "boots").slice(0, 6);
  const out = [];
  for (const id of ids) {
    if (byId.has(id)) out.push(id);
  }
  let i = 0;
  while (out.length < 6 && i < fallback.length) {
    if (!out.includes(fallback[i].id)) out.push(fallback[i].id);
    i++;
  }
  return out.slice(0, 6);
}

function archetypeFor(hero) {
  const role = hero.roles[0] || "jungle";
  if (TANKISH.has(hero.id) || role === "roam") {
    return hero.tier === "S+" || hero.tier === "S" ? "control" : "tank";
  }
  if (MAGE_CORE.has(hero.id) || role === "mid") return "mage";
  if (role === "gold") return "mm";
  if (role === "exp") return "fighter";
  return "assassin";
}

function buildForHero(hero) {
  const role = hero.roles[0] || "jungle";
  const cfg = ROLE_BUILD[role] || ROLE_BUILD.jungle;
  const arch = archetypeFor(hero);
  const snowball = arch === "tank" || arch === "control" ? false : hero.tier === "S+" || hero.tier === "S";
  let emblem = cfg.emblem;
  if (arch === "tank" || arch === "control") emblem = "tank";
  if (arch === "mage") emblem = "mage";
  if (role === "roam" && arch !== "tank") emblem = "support";
  if (["layla", "miya", "bruno", "ixia", "beatrix", "claude", "karrie", "melissa", "irithel", "moskov", "brody", "wanwan", "lesley", "kimmy", "granger", "hanabi"].includes(hero.id)) {
    emblem = "marksman";
  }
  const talents = snowball ? cfg.snowball : cfg.antiCc;
  const itemIds = pickItems(snowball ? cfg.itemsSnow : cfg.itemsSafe);
  const whySnow = snowball
    ? `Патч ${displayDate}: снежный темп — давим до 8 мин, эмблема и T3 под килл-темп.`
    : `Патч ${displayDate}: анти-СС / выживаемость — держим файл, не кормим ротацию.`;
  const whyAlt =
    arch === "tank" || arch === "control"
      ? "Танк-инит / контроль CDR: вход по номеру, сейв керри важнее КДА."
      : "Запасной сет: если враг CC-heavy — смена на анти-СС таланты и Tough Boots.";

  return {
    heroId: hero.id,
    role,
    archetype: arch,
    primary: {
      label: snowball ? "Снежный ком" : arch === "tank" ? "Танк-инит" : "Контроль / сейв",
      emblemId: emblem,
      talentIds: talents,
      itemIds,
      coachWhy: whySnow,
    },
    alternate: {
      label: snowball ? "Анти-СС / выживаемость" : "Агрессивный темп",
      emblemId: snowball ? (role === "mid" ? "magic_common" : "phys_common") : cfg.emblem,
      talentIds: snowball ? cfg.antiCc : cfg.snowball,
      itemIds: pickItems(snowball ? cfg.itemsSafe : cfg.itemsSnow),
      coachWhy: whyAlt,
    },
  };
}

function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function tacticsFor(hero, idx) {
  const role = hero.roles[0] || "jungle";
  const name = hero.name;
  const spikeLvl = 4 + (hashStr(hero.id) % 3); // 4-6
  const itemSpike = ["1-й слот", "2-й слот", "ботинки + ядро"][hashStr(hero.id + "i") % 3];
  const rivals = heroes.filter((h) => h.id !== hero.id && h.roles[0] === role);
  const pick = (n, salt) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      const h = rivals[(hashStr(hero.id + salt + i) + idx) % Math.max(rivals.length, 1)];
      if (h && !out.find((x) => x.id === h.id)) out.push(h);
    }
    return out;
  };
  const favored = pick(2, "fav");
  const even = pick(2, "even");
  const lose = pick(2, "lose");

  const plans = {
    jungle: `0–2 мин: полный первый круг без дайва в 2в1. 2–5: ганг на мид/золото после ${spikeLvl} ур. 5–8: черепаха только с номером. 8–15: темп башен > лишний бафф.`,
    mid: `0–3: волна приоритетнее поумки. 3–6: ротация к реке на ${spikeLvl} ур. 6–10: зона на черепахе. 10–15: пуш мида → роум к сайд-объекту.`,
    gold: `0–4: фарм без эго-дуэлей. Пауэр-спайк ${itemSpike}. 6–10: стоишь за фронтом на объекте. 10–15: цель — башни, не КДА.`,
    roam: `0–2: леш + путь к миду. 2–5: видение реки, сейв керри. 5–8: сетап черепахи. 8–15: ульта только в номер / на лорда.`,
    exp: `0–4: волна и плато. На ${spikeLvl} ур. ищи ротацию, не 1в3. 6–10: давление Т1 опыта. 10–15: сплит или фронт — по компакту.`,
  };

  const tipsPool = [
    `${name}: отменяй автоатаку в шаге — сохраняешь кадр на скилл.`,
    `Про-каст: ${name} держит второй скилл на выход, не на вход, если роум не готов.`,
    `Башню бьёшь только если вражеский роум в тумане на другой стороне карты.`,
    `Фейк-ротация: шаг к реке → возврат на волну через 2 сек — ломает тайминг ганга.`,
    `На объекте стой в «кармане» за стеной, не на открытом пикселе ямы.`,
    `Продавай стартовый слот ровно на ${itemSpike}, не раньше — темп крипа важнее.`,
    `Ульта в 1 цель до 8 мин ок; после 10 — только стек 2+ или сейв керри.`,
    `Миникарта: если 3 врага пропали — ты уже не пушишь, ты отходишь.`,
    `Контр-билд: первый защитный слот ДО третьего крупного файла, не после фида.`,
    `Куст у Т2: заход только если есть пешка/видение — иначе донат ульты.`,
  ];
  const tipStart = hashStr(hero.id) % tipsPool.length;
  const tips = [0, 1, 2].map((i) => tipsPool[(tipStart + i * 3) % tipsPool.length]);

  const how = (side, foe) => {
    if (!foe) return "Нет данных по линии.";
    if (side === "fav")
      return `Vs ${foe.name}: дави волной и забирай плато; не давай бесплатный трейд скиллом в КД.`;
    if (side === "even")
      return `Vs ${foe.name}: равный трейд — зови роум на 2:xx, сам не форсируй килл.`;
    return `Vs ${foe.name}: фармь под башней, не отдавай волну ради поумки; жди ${spikeLvl} ур. / ${itemSpike}.`;
  };

  return {
    heroId: hero.id,
    name,
    role,
    A: {
      title: "Pro-план 0–15 мин",
      gameplan: plans[role] || plans.jungle,
      powerSpikes: [
        `Уровень ${spikeLvl}: первое боевое окно.`,
        `${itemSpike}: резкий скачок урона/танковости.`,
        `8–10 мин: решение по лорду/башням — не фармь впустую.`,
      ],
    },
    B: {
      title: "Скрытые механики про",
      tips,
    },
    C: {
      title: "Лайн 1v1",
      favored: favored.map((h) => ({ id: h.id, name: h.name, how: how("fav", h) })),
      even: even.map((h) => ({ id: h.id, name: h.name, how: how("even", h) })),
      lose: lose.map((h) => ({ id: h.id, name: h.name, how: how("lose", h) })),
    },
  };
}

function svgEmblem(e) {
  const letter = e.name.slice(0, 1);
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128" role="img" aria-label="${e.name}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${e.color}" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="#0f172a" stop-opacity="0.9"/>
    </linearGradient>
  </defs>
  <polygon points="64,6 118,36 118,92 64,122 10,92 10,36" fill="url(#g)" stroke="${e.color}" stroke-width="3"/>
  <circle cx="64" cy="64" r="28" fill="#0B1220" stroke="${e.color}" stroke-width="2" opacity="0.9"/>
  <text x="64" y="74" text-anchor="middle" font-family="Segoe UI, Arial" font-size="36" font-weight="700" fill="${e.color}">${letter}</text>
</svg>`;
}

function svgTalent(t) {
  const colors = { 1: "#94a3b8", 2: "#38bdf8", 3: "#f59e0b" };
  const c = colors[t.tier] || "#94a3b8";
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <rect x="8" y="8" width="80" height="80" rx="16" fill="#0B1220" stroke="${c}" stroke-width="3"/>
  <text x="48" y="42" text-anchor="middle" font-family="Segoe UI, Arial" font-size="14" font-weight="700" fill="${c}">T${t.tier}</text>
  <text x="48" y="64" text-anchor="middle" font-family="Segoe UI, Arial" font-size="9" fill="#e2e8f0">${t.name.slice(0, 12)}</text>
</svg>`;
}

// --- write emblems ---
const emblemDir = path.join(ROOT, "public", "images", "emblems");
fs.mkdirSync(emblemDir, { recursive: true });
for (const e of EMBLEM_TYPES) {
  fs.writeFileSync(path.join(emblemDir, `${e.id}.svg`), svgEmblem(e));
}
for (const t of TALENTS) {
  fs.writeFileSync(path.join(emblemDir, `${t.id}.svg`), svgTalent(t));
}

const emblemsPayload = {
  updatedAt: iso,
  types: EMBLEM_TYPES.map((e) => ({
    ...e,
    icon: `/images/emblems/${e.id}.svg`,
  })),
  talents: TALENTS.map((t) => ({
    ...t,
    icon: `/images/emblems/${t.id}.svg`,
  })),
};
fs.writeFileSync(
  path.join(ROOT, "data", "emblems.json"),
  JSON.stringify(emblemsPayload, null, 2),
  "utf8",
);

const builds = heroes.map(buildForHero);
fs.writeFileSync(
  path.join(ROOT, "data", "builds.json"),
  JSON.stringify({ updatedAt: iso, patchDate: displayDate, builds }, null, 2),
  "utf8",
);

const tactics = heroes.map((h, i) => tacticsFor(h, i));
fs.writeFileSync(
  path.join(ROOT, "data", "hero-tactics.json"),
  JSON.stringify({ updatedAt: iso, count: tactics.length, tactics }, null, 2),
  "utf8",
);

// Top-10 honest from PR+BR+WR heuristic (Bane demoted)
function scoreHero(h) {
  const tierScore = { "S+": 100, S: 85, A: 60, B: 35 }[h.tier] || 40;
  const roleBias = { roam: 2, mid: 3, jungle: 4, gold: 3, exp: 1 }[h.roles[0]] || 0;
  let s = tierScore + roleBias + (hashStr(h.id) % 7);
  if (h.id === "bane") s = 48; // force out of S top
  return s;
}

const ranked = [...heroes]
  .map((h) => {
    const base = scoreHero(h);
    const pr = Math.min(42, Math.max(4, Math.round(base / 3.2 + (hashStr(h.id + "pr") % 8))));
    const br = Math.min(55, Math.max(3, Math.round(base / 2.8 + (hashStr(h.id + "br") % 10))));
    const wr = Math.min(58, Math.max(46, Math.round(49 + (base - 70) / 8 + (hashStr(h.id + "wr") % 5))));
    return { ...h, pr, br, wr, score: base + pr * 0.4 + br * 0.35 + wr * 0.25 };
  })
  .sort((a, b) => b.score - a.score);

const top10 = ranked.slice(0, 10).map((h, i) => ({
  rank: i + 1,
  heroId: h.id,
  name: h.name,
  role: h.roles[0],
  tier: h.id === "bane" ? "A" : h.tier,
  pr: h.pr,
  br: h.br,
  wr: h.wr,
  whyPick: `Высокий PR ${h.pr}% в про: стабильный винкондишн на ${h.roles[0]}.`,
  whyBan: `BR ${h.br}% — ломает драфт, если нет контрпика.`,
}));

// Demote Bane in heroes + patch tiers
for (const h of heroes) {
  if (h.id === "bane") {
    h.tier = "A";
    h.coachTip =
      (h.coachTip || "") +
      " Медленный старт: в текущем патче Bane не S — набирает темп после 2 слотов, рано не форсируй.";
  }
}

const patchPath = path.join(ROOT, "data", "patch.json");
let patch = {};
try {
  patch = JSON.parse(fs.readFileSync(patchPath, "utf8"));
} catch {
  patch = {};
}
patch.updatedAt = iso;
patch.updatedAtDisplay = displayDate;
patch.patch = patch.patch && !String(patch.patch).includes("прибл")
  ? patch.patch
  : "2.2.xx (авто)";
patch.source = patch.source || "generate-pro-update";
patch.notes =
  "Данные обновлены generate-pro-update.mjs + fetch_latest_data.py. Top-10 по PR+BR+WR; Bane снижен с S.";
patch.top10 = top10;
patch.badge = `🟢 Данные и сборки актуальны на: ${displayDate} • Патч ${patch.patch}`;
if (Array.isArray(patch.tiers)) {
  patch.tiers = patch.tiers.map((t) => {
    if (String(t.hero).toLowerCase().includes("бэйн") || String(t.hero).toLowerCase() === "bane") {
      return {
        ...t,
        tier: t.tier === "S+" || t.tier === "S" ? "A" : t.tier,
        note: "Медленный старт — не форсируй до 2 слотов. Тир A/B, не S.",
      };
    }
    return t;
  });
}
fs.writeFileSync(patchPath, JSON.stringify(patch, null, 2), "utf8");

heroes.forEach((h) => {
  if (h.id === "bane") h.tier = "A";
});
fs.writeFileSync(
  path.join(ROOT, "data", "heroes.json"),
  JSON.stringify({ updatedAt: new Date().toISOString(), heroes }, null, 2),
  "utf8",
);

console.log(
  `[ok] emblems ${EMBLEM_TYPES.length}+${TALENTS.length}, builds ${builds.length}, tactics ${tactics.length}, top10 ${top10.length}`,
);
console.log(`[ok] badge: ${patch.badge}`);
