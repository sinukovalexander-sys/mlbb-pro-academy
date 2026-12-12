/**
 * Builds data/heroes.json — full MLBB roster with RU names, counters, weakTo, synergies.
 * Merges handcrafted overrides (tmp_assets/handcrafted-heroes.json) over generated entries.
 *
 * Sources: tmp_assets/hero-meta.json (p3hndrx), winrate.json for tiers.
 */
import fs from "node:fs";
import path from "node:path";
import https from "node:https";
import http from "node:http";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TMP = path.join(ROOT, "tmp_assets");
const OUT = path.join(ROOT, "data", "heroes.json");
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

const RU = JSON.parse(
  fs.readFileSync(path.join(ROOT, "scripts", "ru-hero-names.json"), "utf8"),
);

const ID_ALIASES = {
  "popol-and-kupa": "popol",
  "popolandkupa": "popol",
  "yi-sun-shin": "yisunshin",
  "yu-zhong": "yuzhong",
  "luo-yi": "luoyi",
  "x.borg": "xborg",
  "lapu-lapu": "lapulapu",
};

function normalizeId(uid) {
  const raw = String(uid || "").toLowerCase();
  if (ID_ALIASES[raw]) return ID_ALIASES[raw];
  const stripped = raw.replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "");
  if (ID_ALIASES[stripped]) return ID_ALIASES[stripped];
  return stripped;
}

function fetchBuffer(url, redirects = 0) {
  return new Promise((resolve, reject) => {
    if (redirects > 8) return reject(new Error(`Too many redirects: ${url}`));
    const lib = url.startsWith("https") ? https : http;
    const req = lib.get(
      url,
      { headers: { "User-Agent": UA, Accept: "*/*" }, timeout: 45000 },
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

async function ensureMeta() {
  const local = path.join(TMP, "hero-meta.json");
  if (fs.existsSync(local)) {
    return JSON.parse(fs.readFileSync(local, "utf8"));
  }
  fs.mkdirSync(TMP, { recursive: true });
  const buf = await fetchBuffer(
    "https://raw.githubusercontent.com/p3hndrx/MLBB-API/main/v1/hero-meta-final.json",
  );
  fs.writeFileSync(local, buf);
  return JSON.parse(buf.toString("utf8"));
}

async function ensureWinrate() {
  const local = path.join(TMP, "winrate.json");
  if (fs.existsSync(local)) {
    return JSON.parse(fs.readFileSync(local, "utf8"));
  }
  const buf = await fetchBuffer(
    "https://raw.githubusercontent.com/Pren7/MLBB-Winrate/refs/heads/main/winrate.json",
  );
  fs.writeFileSync(local, buf);
  return JSON.parse(buf.toString("utf8"));
}

function mapLaning(laning = []) {
  const roles = new Set();
  for (const raw of laning) {
    const s = String(raw || "").toLowerCase();
    if (s.includes("roam")) roles.add("roam");
    if (s.includes("mid")) roles.add("mid");
    if (s.includes("jungle") || s.includes("jungl")) roles.add("jungle");
    if (s.includes("gold")) roles.add("gold");
    if (s.includes("exp")) roles.add("exp");
  }
  if (!roles.size) {
    // fallback by empty → mid as safe default is wrong; use jungle for fighters later
    roles.add("mid");
  }
  return [...roles];
}

function classFallbackRoles(cls = "") {
  const c = String(cls).toLowerCase();
  if (c.includes("marksman")) return ["gold"];
  if (c.includes("mage")) return ["mid"];
  if (c.includes("support") || c.includes("tank")) return ["roam"];
  if (c.includes("assassin")) return ["jungle"];
  if (c.includes("fighter")) return ["exp"];
  return ["mid"];
}

function tierFromWinrate(pct) {
  if (pct == null || Number.isNaN(pct)) return "A";
  if (pct >= 54) return "S+";
  if (pct >= 51.5) return "S";
  if (pct >= 48.5) return "A";
  return "B";
}

function ruName(id, enName) {
  if (RU[id]) return RU[id];
  console.warn(`Missing RU name for ${id} (${enName}) — using EN`);
  return enName;
}

function link(id, name, note) {
  return { id, name, note };
}

/** Archetype tags for note generation */
function tagsOf(h) {
  const cls = String(h.class || "").toLowerCase();
  const spec = (h.speciality || []).map((x) => String(x).toLowerCase());
  return {
    isMm: cls.includes("marksman"),
    isMage: cls.includes("mage"),
    isAssassin: cls.includes("assassin"),
    isTank: cls.includes("tank"),
    isSupport: cls.includes("support"),
    isFighter: cls.includes("fighter"),
    isCc: spec.some((s) => s.includes("crowd") || s.includes("control")),
    isBurst: spec.some((s) => s.includes("burst") || s.includes("finisher")),
    isRegen: spec.some((s) => s.includes("regen") || s.includes("heal")),
    isPush: spec.some((s) => s.includes("push")),
    name: h.nameRu,
    id: h.id,
  };
}

function hardNote(self, foe) {
  const a = tagsOf(self);
  const b = tagsOf(foe);
  const pool = [];
  if (a.isTank && b.isMm)
    pool.push(
      `${b.name} без рывка — лёгкая жертва сета/ульты ${a.name}.`,
      `Стек и контроль режут гиперкерри: ${b.name} умирает первой.`,
    );
  if (a.isAssassin && (b.isMm || b.isMage))
    pool.push(
      `Изолированный бэклайн: ${b.name} без сейва — быстрый пик.`,
      `Дайв в ${b.name} до реакции роума.`,
    );
  if (a.isMage && b.isFighter)
    pool.push(
      `Зона и дальность жгут медленный вход ${b.name}.`,
      `${b.name} не доходит через твой пок / контроль.`,
    );
  if (a.isMm && b.isTank)
    pool.push(
      `Чистый / процент ХП пилит танк-фронт вроде ${b.name}.`,
      `Долгий файт — ${b.name} тает под твоим ДПС.`,
    );
  if (a.isSupport && b.isAssassin)
    pool.push(
      `Сейв/щит съедает дайв ${b.name} по керри.`,
      `Контр-инициация против ${b.name}: керри живёт.`,
    );
  if (a.isFighter && b.isMm)
    pool.push(
      `Закрыл дистанцию — ${b.name} без иммуна.`,
      `Давление на линию золота: ${b.name} не фармит спокойно.`,
    );
  if (!pool.length) {
    pool.push(
      `Матчап в твою пользу: ${b.name} слабо отвечает на твой кит.`,
      `В тимфайте приоритет — ${b.name}; твой кит его душит.`,
      `${b.name} проигрывает по темпу/контролю против ${a.name}.`,
    );
  }
  const i = (self.id.charCodeAt(0) + foe.id.charCodeAt(0)) % pool.length;
  return pool[i];
}

function weakNote(self, foe) {
  const a = tagsOf(self);
  const b = tagsOf(foe);
  const pool = [];
  if (b.isAssassin && (a.isMm || a.isMage))
    pool.push(
      `${b.name} залетает с фланга быстрее сейва — стой глубже.`,
      `Дайв ${b.name}: не стой впереди танка, копируй Ветер природы.`,
    );
  if (b.isTank && a.isAssassin)
    pool.push(
      `Сет ${b.name} ловит тебя в открытом поле — бейть кнопку.`,
      `${b.name} наказывает жадный вход без номера.`,
    );
  if (b.isSupport && a.isTank)
    pool.push(
      `Ульта/сейв ${b.name} съедает твою инициацию — жди окна.`,
      `Не ульти в полный сейв ${b.name}.`,
    );
  if (b.isMm && a.isTank)
    pool.push(
      `Чистый урон ${b.name} пилит тебя даже в ульте — фокус командой.`,
      `${b.name} наказывает стек без фокуса по ней.`,
    );
  if (b.isMage && a.isFighter)
    pool.push(
      `Зона ${b.name} режет вход — обходи или жди кд.`,
      `${b.name} держит дистанцию: не беги в конус втёмную.`,
    );
  if (!pool.length) {
    pool.push(
      `${b.name} — бан/страх в драфте: ломает твой винкондишн.`,
      `Против ${b.name} играй от кд и номера, не от эго-файта.`,
      `Как выжить vs ${b.name}: позиция + предмет-контр, не форс 1 на 1.`,
    );
  }
  const i = (self.id.charCodeAt(1) + foe.id.charCodeAt(0)) % pool.length;
  return pool[i];
}

function synNote(self, mate, roleHint) {
  const a = tagsOf(self);
  const b = tagsOf(mate);
  if (a.isTank && (b.isMm || b.isMage))
    return `Сет ${a.name} → ${b.name} спокойно бьёт пачку.`;
  if (a.isSupport && (b.isAssassin || b.isMm))
    return `Сейв/линк на ${b.name} — снежный ком или протект.`;
  if (a.isAssassin && b.isSupport)
    return `${b.name} даёт окно для дайва ${a.name}.`;
  if (a.isMage && b.isTank)
    return `Контроль ${b.name} держит стек под зону ${a.name}.`;
  if (a.isMm && b.isTank)
    return `Фронт ${b.name} открывает пространство для ${a.name}.`;
  if (a.isFighter && b.isMage)
    return `Давление ${a.name} + зона ${b.name} в тимфайте.`;
  if (roleHint)
    return `Связка под 5в5: ${a.name} + ${b.name} (${roleHint}).`;
  return `${a.name} + ${b.name} — сильный темп/тимфайт.`;
}

function powerSpikesFor(h) {
  const roles = h.roles;
  const name = h.nameRu;
  const lines = [];
  if (roles.includes("jungle")) {
    lines.push("1:30–2:10: первый ганг после красного/синего — не фарми впустую.");
    lines.push("4 ур.: ульта готова — окно на черепаху / пик мида.");
    lines.push("После 8 мин: темп башен важнее лишней пачки леса.");
  } else if (roles.includes("gold")) {
    lines.push("0–4 мин: чистый фарм под T1, не чекай речной куст соло.");
    lines.push("2–3 слота кора — окно тимфайта; до этого не форси.");
    lines.push("Лейт: позиция за танком, Ветер природы vs дайв.");
  } else if (roles.includes("mid")) {
    lines.push("Приоритет волны > ранний роум без вижна.");
    lines.push("4 ур.: ульта на объект / ганг — не трать в молоко.");
    lines.push("Ротация к черепахе с номером, не соло-геройство.");
  } else if (roles.includes("roam")) {
    lines.push("0:20–1:30: помоги лесу / миду, не корми золото врага.");
    lines.push("Роум-слот 2+: полноценный энгэйдж или сейв 5 на 5.");
    lines.push("Ульта = тимфайт у объекта, не килл 1 цели без плана.");
  } else if (roles.includes("exp")) {
    lines.push("Приоритет волны экспа — не отдавай пластину бесплатно.");
    lines.push("Спайк 4 ур. / кора — ротация к черепахе если номер.");
    lines.push("В лейте: ты фронт или сплит — не оба сразу без пинга.");
  }
  if (lines.length < 3) {
    lines.push(`Спайк ${name}: первая ульта решает ранний объект.`);
    lines.push("Кора 2–3 слота — окно форса.");
    lines.push("Не форси без вижна и номера.");
  }
  return lines.slice(0, 3);
}

function coachTipFor(h) {
  const t = tagsOf(h);
  if (t.isTank) return "Твой сет = тимфайт. Пустая ульта в 1 цель в лейте = поражение.";
  if (t.isSupport) return "Ты играешь от чужих ульт и сейва керри, не от своего КДА.";
  if (t.isAssassin) return "Пикай изолированных. Вход без выхода — донат.";
  if (t.isMm) return "Фарм и позиция важнее героизма. Мёртвый гиперкерри = 0 урона.";
  if (t.isMage) return "Волна + зона на объекте. Не отдавай мид ради пустого роума.";
  if (t.isFighter) return "Дави линию, ротируй по номеру. Эго-1на3 под башней — бан.";
  return `Играй от сильных сторон ${h.nameRu}: темп, контроль, не эго.`;
}

function vsCounterFor(h, weakTo) {
  if (!weakTo.length) return "Играй от вижна и номера. Не форси без команды.";
  const names = weakTo.slice(0, 2).map((x) => x.name).join(" / ");
  return `Главный страх: ${names}. Бейть кнопку, позиция глубже, копируй контр-предмет.`;
}

function pickUnique(ids, exclude, n) {
  const out = [];
  for (const id of ids) {
    if (exclude.has(id)) continue;
    if (out.includes(id)) continue;
    out.push(id);
    if (out.length >= n) break;
  }
  return out;
}

function ensureMetaFresh(meta) {
  return (meta.data || []).filter(
    (h) => h.uid && h.uid !== "null" && h.hero_name && h.hero_name !== "None",
  );
}

async function main() {
  console.log("Generating full heroes DB…");
  const meta = await ensureMeta();
  const winrate = await ensureWinrate();
  const raw = ensureMetaFresh(meta);

  const wrByName = new Map(
    winrate.map((w) => [String(w.name).toLowerCase(), w]),
  );

  // mlid → normalized id
  const byMlid = new Map();
  const byEn = new Map();
  const heroesPrep = [];

  for (const h of raw) {
    const id = normalizeId(h.uid);
    let roles = mapLaning(h.laning);
    if (roles.length === 1 && roles[0] === "mid" && !String(h.laning?.[0] || "").toLowerCase().includes("mid")) {
      roles = classFallbackRoles(h.class);
    }
    // if laning empty-ish
    if (!h.laning || !h.laning.filter(Boolean).length) {
      roles = classFallbackRoles(h.class);
    }
    const nameRu = ruName(id, h.hero_name);
    const wr = wrByName.get(String(h.hero_name).toLowerCase());
    const wrPct = wr?.winrate ? parseFloat(String(wr.winrate).replace("%", "")) : null;
    const entry = {
      id,
      mlid: String(h.mlid || ""),
      enName: h.hero_name,
      nameRu,
      roles,
      class: h.class || "",
      speciality: h.speciality || [],
      portrait: h.portrait || "",
      tier: tierFromWinrate(wrPct),
      wrPct,
      countersRaw: h.counters || [],
      synergiesRaw: h.synergies || [],
      relations: h.relations || null,
      iconNames: [h.hero_name, h.uid].filter(Boolean),
    };
    heroesPrep.push(entry);
    if (entry.mlid) byMlid.set(entry.mlid, id);
    byEn.set(entry.enName.toLowerCase(), id);
    byEn.set(id, id);
  }

  // resolve heroid (number) from counters — meta uses heroid as mlid-like index
  // In meta counters.heroid is numeric MLBB id matching mlid
  function resolveEnemy(ref) {
    if (!ref) return null;
    if (ref.heroname) {
      const byName = byEn.get(String(ref.heroname).toLowerCase());
      if (byName) return byName;
      const norm = normalizeId(ref.heroname);
      if (byEn.has(norm)) return byEn.get(norm);
      // try among prep
      const hit = heroesPrep.find(
        (x) => normalizeId(x.enName) === normalizeId(ref.heroname),
      );
      if (hit) return hit.id;
    }
    if (ref.heroid != null) {
      const id = byMlid.get(String(ref.heroid));
      if (id) return id;
    }
    return null;
  }

  function resolveMlidList(strOrArr) {
    const parts = Array.isArray(strOrArr)
      ? strOrArr
      : String(strOrArr || "")
          .split(/\s+/)
          .filter(Boolean);
    return parts
      .map((p) => byMlid.get(String(p)))
      .filter(Boolean);
  }

  const byId = new Map(heroesPrep.map((h) => [h.id, h]));

  // Role pools for synergy fill (5-man thinking)
  const byRole = {
    roam: heroesPrep.filter((h) => h.roles.includes("roam")).map((h) => h.id),
    mid: heroesPrep.filter((h) => h.roles.includes("mid")).map((h) => h.id),
    jungle: heroesPrep.filter((h) => h.roles.includes("jungle")).map((h) => h.id),
    gold: heroesPrep.filter((h) => h.roles.includes("gold")).map((h) => h.id),
    exp: heroesPrep.filter((h) => h.roles.includes("exp")).map((h) => h.id),
  };

  const ROLE_ORDER = ["roam", "jungle", "mid", "exp", "gold"];

  function fillSynergyIds(self) {
    const exclude = new Set([self.id]);
    const chosen = [];

    // from relations / raw synergies first
    const fromRel = resolveMlidList(self.relations?.synergy?.heroids || []);
    const fromRaw = (self.synergiesRaw || [])
      .map((r) => resolveEnemy(r))
      .filter(Boolean);
    for (const id of [...fromRel, ...fromRaw]) {
      if (!exclude.has(id) && byId.has(id)) {
        chosen.push(id);
        exclude.add(id);
      }
      if (chosen.length >= 4) break;
    }

    // fill remaining roles for 5-man (prefer other roles)
    const myPrimary = self.roles[0];
    for (const role of ROLE_ORDER) {
      if (chosen.length >= 4) break;
      if (role === myPrimary && self.roles.length === 1) {
        // still allow off-role mates later
      }
      const pool = byRole[role].filter((id) => !exclude.has(id));
      // skip if we already have someone primarily in this role
      const already = chosen.some((id) => byId.get(id)?.roles[0] === role);
      if (already && role !== myPrimary) continue;
      if (!pool.length) continue;
      // pick high-tier first
      pool.sort(
        (a, b) => (byId.get(b).wrPct || 0) - (byId.get(a).wrPct || 0),
      );
      const pick = pool[0];
      chosen.push(pick);
      exclude.add(pick);
    }

    // absolute fill
    if (chosen.length < 4) {
      const rest = heroesPrep
        .map((h) => h.id)
        .filter((id) => !exclude.has(id));
      for (const id of rest) {
        chosen.push(id);
        if (chosen.length >= 4) break;
      }
    }
    return chosen.slice(0, 4);
  }

  function fillCounterIds(self, kind) {
    const exclude = new Set([self.id]);
    const chosen = [];
    const relKey = kind === "hard" ? "strong_against" : "weak_against";
    const fromRel = resolveMlidList(self.relations?.[relKey]?.heroids || []);
    const fromRaw =
      kind === "hard"
        ? (self.countersRaw || []).map((r) => resolveEnemy(r)).filter(Boolean)
        : [];

    // For weakTo, invert: heroes that list us in counters, plus relation weak
    let inverted = [];
    if (kind === "weak") {
      inverted = heroesPrep
        .filter((h) =>
          (h.countersRaw || []).some((c) => resolveEnemy(c) === self.id),
        )
        .map((h) => h.id);
    }

    for (const id of [...fromRel, ...fromRaw, ...inverted]) {
      if (!exclude.has(id) && byId.has(id)) {
        chosen.push(id);
        exclude.add(id);
      }
      if (chosen.length >= 4) break;
    }

    // archetype fill
    if (chosen.length < 3) {
      const t = tagsOf(self);
      let pool = [];
      if (kind === "hard") {
        if (t.isTank || t.isSupport)
          pool = heroesPrep.filter((h) => tagsOf(h).isMm || tagsOf(h).isMage);
        else if (t.isAssassin)
          pool = heroesPrep.filter((h) => tagsOf(h).isMm || tagsOf(h).isMage);
        else if (t.isMm)
          pool = heroesPrep.filter((h) => tagsOf(h).isTank || tagsOf(h).isFighter);
        else if (t.isMage)
          pool = heroesPrep.filter(
            (h) => tagsOf(h).isFighter || tagsOf(h).isTank,
          );
        else
          pool = heroesPrep.filter((h) => tagsOf(h).isMm);
      } else {
        if (t.isMm || t.isMage)
          pool = heroesPrep.filter(
            (h) => tagsOf(h).isAssassin || tagsOf(h).isTank,
          );
        else if (t.isTank)
          pool = heroesPrep.filter(
            (h) => tagsOf(h).isMm || tagsOf(h).isSupport,
          );
        else if (t.isAssassin)
          pool = heroesPrep.filter(
            (h) => tagsOf(h).isTank || tagsOf(h).isSupport,
          );
        else
          pool = heroesPrep.filter((h) => tagsOf(h).isMage || tagsOf(h).isMm);
      }
      pool = pool.filter((h) => !exclude.has(h.id));
      pool.sort((a, b) => (b.wrPct || 0) - (a.wrPct || 0));
      for (const h of pool) {
        chosen.push(h.id);
        exclude.add(h.id);
        if (chosen.length >= 4) break;
      }
    }
    return pickUnique(chosen, new Set(), 4);
  }

  const generated = heroesPrep.map((self) => {
    const hardIds = fillCounterIds(self, "hard");
    const weakIds = fillCounterIds(self, "weak");
    const synIds = fillSynergyIds(self);

    const hardCounters = hardIds.map((id) => {
      const foe = byId.get(id);
      return link(id, foe.nameRu, hardNote(self, foe));
    });
    const weakTo = weakIds.map((id) => {
      const foe = byId.get(id);
      return link(id, foe.nameRu, weakNote(self, foe));
    });
    const synergies = synIds.map((id) => {
      const mate = byId.get(id);
      const roleHint = mate.roles[0];
      return link(id, mate.nameRu, synNote(self, mate, roleHint));
    });

    // guarantee non-empty
    if (!hardCounters.length) {
      const foe = heroesPrep.find((h) => h.id !== self.id);
      hardCounters.push(
        link(foe.id, foe.nameRu, hardNote(self, foe)),
      );
    }
    if (!weakTo.length) {
      const foe = heroesPrep.find((h) => h.id !== self.id && h.id !== hardCounters[0]?.id);
      weakTo.push(link(foe.id, foe.nameRu, weakNote(self, foe)));
    }
    while (synergies.length < 4) {
      const foe = heroesPrep.find(
        (h) =>
          h.id !== self.id &&
          !synergies.some((s) => s.id === h.id),
      );
      if (!foe) break;
      synergies.push(link(foe.id, foe.nameRu, synNote(self, foe, foe.roles[0])));
    }

    const powerSpikes = powerSpikesFor(self);
    const coachTip = coachTipFor(self);
    const vsCounter = vsCounterFor(self, weakTo);

    return {
      id: self.id,
      name: self.nameRu,
      enName: self.enName,
      roles: self.roles,
      tier: self.tier,
      hardCounters,
      weakTo,
      synergies,
      powerSpikes,
      coachTip,
      vsCounter,
      tip: coachTip,
      counters: hardCounters.map((x) => x.name),
      counteredBy: weakTo.map((x) => x.name),
      _meta: {
        class: self.class,
        portrait: self.portrait,
        iconNames: self.iconNames,
        wrPct: self.wrPct,
      },
    };
  });

  function stripMeta(h) {
    const { _meta, ...rest } = h;
    return {
      ...rest,
      enName: h.enName || rest.enName,
      iconNames: _meta?.iconNames || [h.enName, h.id].filter(Boolean),
      portrait: _meta?.portrait || null,
    };
  }

  // Merge handcrafted overrides
  const overridePath = path.join(TMP, "handcrafted-heroes.json");
  let overrides = [];
  if (fs.existsSync(overridePath)) {
    overrides = JSON.parse(fs.readFileSync(overridePath, "utf8"));
  }
  const overrideMap = new Map(overrides.map((h) => [h.id, h]));

  const merged = generated.map((g) => {
    const o = overrideMap.get(g.id);
    if (!o) return stripMeta(g);
    // keep handcrafted gameplay text; preserve enName/meta from generated
    return stripMeta({
      ...g,
      ...o,
      name: o.name || g.name,
      enName: g.enName,
      roles: o.roles?.length ? o.roles : g.roles,
      _meta: g._meta,
    });
  });

  // Add any override not in meta (shouldn't happen)
  for (const o of overrides) {
    if (!merged.some((h) => h.id === o.id)) {
      console.warn("Override not in meta, appending:", o.id);
      merged.push(
        stripMeta({ ...o, enName: o.id, _meta: { iconNames: [o.id] } }),
      );
    }
  }

  merged.sort((a, b) => a.name.localeCompare(b.name, "ru"));

  // Validate
  const gaps = [];
  for (const h of merged) {
    if (!h.name) gaps.push(`${h.id}: empty name`);
    if (!h.roles?.length) gaps.push(`${h.id}: no roles`);
    if (!h.hardCounters?.length) gaps.push(`${h.id}: no hardCounters`);
    if (!h.weakTo?.length) gaps.push(`${h.id}: no weakTo`);
    if (!h.synergies?.length) gaps.push(`${h.id}: no synergies`);
    if (!RU[h.id]) gaps.push(`${h.id}: missing RU map (used ${h.name})`);
  }

  const assetIndex = merged.map((h) => ({
    id: h.id,
    names: [...new Set([...(h.iconNames || []), h.enName].filter(Boolean))],
    portrait: h.portrait || null,
  }));

  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  // Strip helper fields from public heroes json
  const publicHeroes = merged.map(
    ({ iconNames, portrait, enName, ...hero }) => ({
      ...hero,
      enName,
    }),
  );
  fs.writeFileSync(OUT, JSON.stringify({ updatedAt: new Date().toISOString(), heroes: publicHeroes }, null, 2));
  fs.writeFileSync(
    path.join(TMP, "hero-asset-index.json"),
    JSON.stringify(assetIndex, null, 2),
  );

  const missingRu = Object.keys(RU).filter((id) => !merged.some((h) => h.id === id));
  const missingInRuMap = merged.filter((h) => !RU[h.id]).map((h) => h.id);

  console.log(
    JSON.stringify(
      {
        total: merged.length,
        overrides: overrides.length,
        gaps: gaps.length,
        gapSample: gaps.slice(0, 10),
        missingInRuMap,
        ruMapUnused: missingRu,
        out: OUT,
      },
      null,
      2,
    ),
  );

  if (merged.length < 100) {
    console.error("FAILED: expected 100+ heroes");
    process.exit(1);
  }
  if (gaps.some((g) => g.includes("no hardCounters") || g.includes("no weakTo") || g.includes("no synergies") || g.includes("no roles"))) {
    console.error("FAILED: empty critical fields");
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
