import { getItem } from "@/data/items";
import type { HeroDef, ItemDef, RoleId } from "@/data/types";

export type DamageKind = "phys" | "magic" | "true" | "heal";

export type BotScenarioId =
  | "phys_armor"
  | "mag_resist"
  | "heal_vamp"
  | "burst_crit";

export interface CombatStats {
  maxHp: number;
  physAtk: number;
  magPower: number;
  physDef: number;
  magDef: number;
  physPenFlat: number;
  physPenPct: number;
  magPenFlat: number;
  magPenPct: number;
  critChance: number;
  critDamage: number;
  lifesteal: number;
  spellVamp: number;
  antiheal: number;
  aspd: number;
  skillMult: number;
  damageType: "phys" | "magic" | "hybrid";
}

export interface FloatNumber {
  id: string;
  kind: DamageKind;
  value: number;
  label: string;
  x: number;
}

export interface AttackResult {
  hits: FloatNumber[];
  damageDealt: number;
  healed: number;
  targetHpAfter: number;
  targetMaxHp: number;
  pctRemoved: number;
  mitigatedPhys: number;
  mitigatedMag: number;
  summary: string;
}

export interface CoachVerdict {
  impact: "weak" | "ok" | "strong";
  headline: string;
  tips: string[];
  swapFromId: string | null;
  swapToId: string | null;
  swapLabel: string | null;
  botWarn: string | null;
}

/** Offensive overlays — ItemDef хранит в основном деф. */
const ITEM_OFFENSE: Record<
  string,
  Partial<{
    atk: number;
    magic: number;
    physPenFlat: number;
    physPenPct: number;
    magPenFlat: number;
    magPenPct: number;
    crit: number;
    critDmg: number;
    lifesteal: number;
    spellVamp: number;
    aspd: number;
    skillMult: number;
  }>
> = {
  bod: { atk: 70, physPenPct: 0.2 },
  malefic_roar: { atk: 60, physPenPct: 0.4 },
  golden_staff: { atk: 55, aspd: 0.2 },
  corrosion: { atk: 40, aspd: 0.2 },
  dhs: { atk: 60, aspd: 0.25 },
  endless: { atk: 65, aspd: 0.1 },
  bfury: { atk: 65, lifesteal: 0.1 },
  won: {},
  rgm: { atk: 60, crit: 0.25 },
  haas: { atk: 40, lifesteal: 0.2 },
  sea_halberd: { atk: 70 },
  hunter_strike: { atk: 70, physPenFlat: 15 },
  war_axe: { atk: 80 },
  heptaseas: { atk: 70, physPenFlat: 15 },
  scarlet: { atk: 60, crit: 0.25, critDmg: 0.4 },
  bloodlust: { atk: 70, spellVamp: 0.15 },
  windtalker: { atk: 35, aspd: 0.3, crit: 0.2 },
  sky_piercer: { atk: 50 },
  malefic_gun: { atk: 40 },
  deadly_blade: { atk: 55 },
  magic_blade: { atk: 40 },
  dragon_spear: { atk: 55 },
  lt: { magic: 75 },
  holy_crystal: { magic: 90 },
  divine_glaive: { magic: 65, magPenPct: 0.4 },
  fleeting: { magic: 55 },
  genius: { magic: 70, magPenFlat: 20 },
  blood_wings: { magic: 90 },
  winter: {},
  clock: { magic: 60 },
  talisman: { magic: 55 },
  conc_energy: { magic: 55, spellVamp: 0.2 },
  glowing: { magic: 70 },
  iqw: { magic: 65 },
  necklace: {},
  starlium: { magic: 50 },
  feather: { magic: 45 },
  flask: { magic: 40 },
  elegant: { atk: 45 },
  queen_wings: {},
  blade_armor: {},
  antique: {},
  athena: {},
  radiant: {},
  oracle: { spellVamp: 0.1 },
  dominance: {},
  twilight: {},
  immortality: {},
  bruteforce: { atk: 30 },
};

const ROLE_BASE: Record<
  RoleId,
  {
    hp: number;
    atk: number;
    magic: number;
    physDef: number;
    magDef: number;
    damageType: CombatStats["damageType"];
    skillMult: number;
  }
> = {
  gold: {
    hp: 2550,
    atk: 145,
    magic: 0,
    physDef: 18,
    magDef: 10,
    damageType: "phys",
    skillMult: 2.4,
  },
  jungle: {
    hp: 2700,
    atk: 130,
    magic: 40,
    physDef: 22,
    magDef: 12,
    damageType: "phys",
    skillMult: 3.1,
  },
  mid: {
    hp: 2480,
    atk: 40,
    magic: 160,
    physDef: 16,
    magDef: 14,
    damageType: "magic",
    skillMult: 3.4,
  },
  exp: {
    hp: 2900,
    atk: 135,
    magic: 20,
    physDef: 28,
    magDef: 16,
    damageType: "phys",
    skillMult: 2.8,
  },
  roam: {
    hp: 3100,
    atk: 90,
    magic: 60,
    physDef: 35,
    magDef: 22,
    damageType: "hybrid",
    skillMult: 2.0,
  },
};

export const BOT_SCENARIOS: {
  id: BotScenarioId;
  label: string;
  itemIds: string[];
  hint: string;
}[] = [
  {
    id: "phys_armor",
    label: "🛡️ Много физ. брони (Шипованная + Древняя кираса)",
    itemIds: [
      "blade_armor",
      "antique",
      "warrior_boots",
      "twilight",
      "immortality",
      "bruteforce",
    ],
    hint: "Бот стакает физ. броню — нужен % пробитие и чистый урон.",
  },
  {
    id: "mag_resist",
    label: "🔮 Много маг. защиты (Щит Афины + Сияющая броня)",
    itemIds: [
      "athena",
      "radiant",
      "tough_boots",
      "oracle",
      "immortality",
      "cursed_helm",
    ],
    hint: "Маг. щиты и MR — нужен % маг. пробитие или физ. урон.",
  },
  {
    id: "heal_vamp",
    label: "💚 Отхил/вампиризм (Оракул + Концентрированная энергия)",
    itemIds: [
      "oracle",
      "conc_energy",
      "queen_wings",
      "haas",
      "bloodlust",
      "demon_boots",
    ],
    hint: "Бот откатывает ХП — антихил обязателен.",
  },
  {
    id: "burst_crit",
    label: "💥 Взрывной урон / криты",
    itemIds: [
      "scarlet",
      "rgm",
      "windtalker",
      "bod",
      "endless",
      "swift_boots",
    ],
    hint: "Крит-взрыв — тебе нужны щиты, Wind of Nature, Зимняя корона.",
  },
];

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function mitigation(def: number): number {
  return def / (def + 120);
}

export function buildCombatStats(
  hero: HeroDef,
  slotIds: string[],
): CombatStats {
  const role = hero.roles[0] ?? "gold";
  const base = ROLE_BASE[role];
  const items = slotIds.map((id) => getItem(id)).filter(Boolean) as ItemDef[];

  let stats: CombatStats = {
    maxHp: base.hp,
    physAtk: base.atk,
    magPower: base.magic,
    physDef: base.physDef,
    magDef: base.magDef,
    physPenFlat: 0,
    physPenPct: 0,
    magPenFlat: 0,
    magPenPct: 0,
    critChance: 0.05,
    critDamage: 2,
    lifesteal: 0,
    spellVamp: 0,
    antiheal: 0,
    aspd: 1,
    skillMult: base.skillMult,
    damageType: base.damageType,
  };

  for (const item of items) {
    stats.maxHp += item.hp;
    stats.physDef += item.physDef;
    stats.magDef += item.magDef;
    stats.antiheal = Math.max(stats.antiheal, item.antiheal);
    const off = ITEM_OFFENSE[item.id];
    if (!off) continue;
    stats.physAtk += off.atk ?? 0;
    stats.magPower += off.magic ?? 0;
    stats.physPenFlat += off.physPenFlat ?? 0;
    stats.physPenPct = Math.min(0.55, stats.physPenPct + (off.physPenPct ?? 0));
    stats.magPenFlat += off.magPenFlat ?? 0;
    stats.magPenPct = Math.min(0.55, stats.magPenPct + (off.magPenPct ?? 0));
    stats.critChance = Math.min(0.85, stats.critChance + (off.crit ?? 0));
    stats.critDamage += off.critDmg ?? 0;
    stats.lifesteal += off.lifesteal ?? 0;
    stats.spellVamp += off.spellVamp ?? 0;
    stats.aspd += off.aspd ?? 0;
    stats.skillMult += off.skillMult ?? 0;
  }

  // Magic heroes: treat magic items as primary
  if (stats.magPower > stats.physAtk * 1.15) stats.damageType = "magic";
  else if (stats.physAtk > stats.magPower * 1.15) stats.damageType = "phys";
  else stats.damageType = "hybrid";

  return stats;
}

function applyArmor(
  raw: number,
  kind: "phys" | "magic",
  attacker: CombatStats,
  defender: CombatStats,
): { dealt: number; mitigated: number } {
  const def =
    kind === "phys"
      ? Math.max(
          0,
          defender.physDef * (1 - attacker.physPenPct) - attacker.physPenFlat,
        )
      : Math.max(
          0,
          defender.magDef * (1 - attacker.magPenPct) - attacker.magPenFlat,
        );
  const mit = mitigation(def);
  const dealt = Math.max(1, Math.round(raw * (1 - mit)));
  return { dealt, mitigated: Math.round(raw - dealt) };
}

export function simulateAttack(
  mode: "aa" | "fullcast" | "dps5",
  attacker: CombatStats,
  defender: CombatStats,
  defenderHp: number,
): AttackResult {
  const hits: FloatNumber[] = [];
  let damageDealt = 0;
  let healed = 0;
  let mitigatedPhys = 0;
  let mitigatedMag = 0;
  let hp = defenderHp;

  const push = (
    kind: DamageKind,
    value: number,
    label: string,
    x: number,
  ) => {
    hits.push({ id: uid(), kind, value: Math.round(value), label, x });
  };

  const strike = (
    rawPhys: number,
    rawMagic: number,
    rawTrue: number,
    canCrit: boolean,
    x: number,
  ) => {
    let p = rawPhys;
    let m = rawMagic;
    if (canCrit && Math.random() < attacker.critChance) {
      const mult = attacker.critDamage;
      if (attacker.damageType !== "magic") p *= mult;
      else m *= mult;
      push("phys", 0, "КРИТ!", x);
    }
    if (p > 0) {
      const r = applyArmor(p, "phys", attacker, defender);
      mitigatedPhys += r.mitigated;
      damageDealt += r.dealt;
      hp -= r.dealt;
      push("phys", r.dealt, `-${r.dealt} физ`, x - 8);
      if (r.mitigated > 40) {
        push("phys", r.mitigated, `броня −${r.mitigated}`, x + 18);
      }
      const ls = r.dealt * attacker.lifesteal * (1 - defender.antiheal);
      if (ls > 5) {
        healed += ls;
        push("heal", ls, `+${Math.round(ls)} вамп`, x);
      }
    }
    if (m > 0) {
      const r = applyArmor(m, "magic", attacker, defender);
      mitigatedMag += r.mitigated;
      damageDealt += r.dealt;
      hp -= r.dealt;
      push("magic", r.dealt, `-${r.dealt} маг`, x + 6);
      if (r.mitigated > 40) {
        push("magic", r.mitigated, `MR −${r.mitigated}`, x + 22);
      }
      const sv = r.dealt * attacker.spellVamp * (1 - defender.antiheal);
      if (sv > 5) {
        healed += sv;
        push("heal", sv, `+${Math.round(sv)} SV`, x - 12);
      }
    }
    if (rawTrue > 0) {
      const t = Math.round(rawTrue);
      damageDealt += t;
      hp -= t;
      push("true", t, `-${t} чист`, x);
    }
  };

  if (mode === "aa") {
    const phys =
      attacker.damageType === "magic" ? attacker.physAtk * 0.15 : attacker.physAtk;
    const mag =
      attacker.damageType === "phys" ? 0 : attacker.magPower * 0.35;
    strike(phys, mag, 0, true, 40);
  } else if (mode === "fullcast") {
    // skill 1 + 2 + ult
    const baseP =
      attacker.damageType === "magic" ? attacker.physAtk * 0.2 : attacker.physAtk;
    const baseM =
      attacker.damageType === "phys" ? attacker.magPower * 0.15 : attacker.magPower;
    strike(baseP * 0.9, baseM * 0.7, 0, false, 20);
    strike(baseP * 1.1, baseM * 0.9, baseP * 0.05, true, 48);
    strike(
      baseP * attacker.skillMult * 0.45,
      baseM * attacker.skillMult * 0.55,
      (baseP + baseM) * 0.08,
      true,
      76,
    );
  } else {
    // 5s DPS burst window
    const ticks = Math.max(3, Math.round(3 + attacker.aspd * 2));
    for (let i = 0; i < ticks; i++) {
      const phys =
        attacker.damageType === "magic"
          ? attacker.physAtk * 0.2
          : attacker.physAtk * (0.85 + i * 0.05);
      const mag =
        attacker.damageType === "phys"
          ? 0
          : attacker.magPower * (0.4 + i * 0.08);
      strike(phys, mag, i === ticks - 1 ? (phys + mag) * 0.1 : 0, true, 15 + i * 12);
    }
  }

  hp = Math.max(0, Math.round(hp));
  const pctRemoved =
    defender.maxHp > 0
      ? Math.min(100, Math.round((damageDealt / defender.maxHp) * 1000) / 10)
      : 0;

  const summary = `Нанесено ${Math.round(damageDealt)} урона (−${pctRemoved}% ХП). Броня съела ${mitigatedPhys}, MR ${mitigatedMag}. Хил/вамп: ${Math.round(healed)}.`;

  return {
    hits,
    damageDealt: Math.round(damageDealt),
    healed: Math.round(healed),
    targetHpAfter: hp,
    targetMaxHp: defender.maxHp,
    pctRemoved,
    mitigatedPhys,
    mitigatedMag,
    summary,
  };
}

const COUNTER_SWAPS: {
  whenScenario: BotScenarioId;
  preferIds: string[];
  dropWeak: (id: string, stats: CombatStats, slots: string[]) => boolean;
  tip: (from: string, to: string) => string;
}[] = [
  {
    whenScenario: "phys_armor",
    preferIds: ["malefic_roar", "bod", "hunter_strike", "divine_glaive"],
    dropWeak: (id) =>
      ["windtalker", "haas", "corrosion", "golden_staff", "elegant"].includes(id),
    tip: (from, to) =>
      `Замени ${from} на ${to}: против стака брони нужен % пробитие, иначе урон в молоко.`,
  },
  {
    whenScenario: "mag_resist",
    preferIds: ["divine_glaive", "genius", "bod", "malefic_roar"],
    dropWeak: (id) =>
      ["holy_crystal", "blood_wings", "conc_energy", "talisman"].includes(id),
    tip: (from, to) =>
      `Замени ${from} на ${to}: Афина + Сияющая съедают сырую магию — бери пробитие или уходи в физ.`,
  },
  {
    whenScenario: "heal_vamp",
    preferIds: ["dominance", "necklace", "sea_halberd", "antique"],
    dropWeak: (id) =>
      ["haas", "conc_energy", "bfury", "oracle", "bloodlust"].includes(id),
    tip: (from, to) =>
      `Замени ${from} на ${to}: бот откатывает ХП — без антихила ты кормишь вечный файт.`,
  },
  {
    whenScenario: "burst_crit",
    preferIds: ["blade_armor", "twilight", "won", "winter", "immortality"],
    dropWeak: (id, _s, slots) => {
      const off = ["bod", "scarlet", "rgm", "endless", "war_axe"];
      return off.includes(id) && !slots.includes("blade_armor") && !slots.includes("won");
    },
    tip: (from, to) =>
      `Замени ${from} на ${to}: против крит-взрыва держи Шипованную / Ветер природы / Зимнюю корону.`,
  },
];

export function coachVerdict(
  scenario: BotScenarioId,
  playerSlots: string[],
  lastPct: number,
): CoachVerdict {
  const slots = playerSlots.filter(Boolean);
  const rule = COUNTER_SWAPS.find((r) => r.whenScenario === scenario)!;
  const hasCounter = rule.preferIds.some((id) => slots.includes(id));
  const tips: string[] = [];

  let swapFromId: string | null = null;
  let swapToId: string | null = null;

  const missing = rule.preferIds.find((id) => !slots.includes(id));
  const weakSlot = slots.find((id) =>
    rule.dropWeak(id, buildDummy(), slots),
  );

  if (missing && (weakSlot || slots.length < 6)) {
    swapFromId = weakSlot ?? slots[slots.length - 1] ?? null;
    swapToId = missing;
    const fromName = swapFromId ? getItem(swapFromId)?.name ?? swapFromId : "?";
    const toName = getItem(missing)?.name ?? missing;
    tips.push(rule.tip(fromName, toName));
  }

  if (scenario === "phys_armor" && !slots.includes("malefic_roar")) {
    tips.push(
      "Против Шипованной + Древней кирасы Зловещий рёв почти обязателен на физ-керри.",
    );
  }
  if (scenario === "heal_vamp" && !slots.some((id) => ["dominance", "necklace", "sea_halberd"].includes(id))) {
    tips.push(
      "Поставь Господство льда или Ожерелье Дюранса — иначе Оракул + КЭ откатывают весь урон.",
    );
  }
  if (scenario === "mag_resist" && !slots.includes("divine_glaive") && !slots.includes("bod")) {
    tips.push(
      "Щит Афины сжигает первый пакет — бери Божественную глефу или уходи в физ. Клинок отчаяния.",
    );
  }
  if (scenario === "burst_crit" && !slots.includes("won") === false) {
    tips.push(
      "Держи Ветер природы в слоте против крит-марков — один актив спасает от ваншота.",
    );
  }

  if (tips.length === 0) {
    tips.push("Сборка уже бьёт в слабое место бота. Дожимай слоты под его следующий респек.");
  }

  let impact: CoachVerdict["impact"] = "ok";
  if (lastPct >= 45 || (hasCounter && lastPct >= 28)) impact = "strong";
  if (lastPct < 18 || (!hasCounter && lastPct < 30)) impact = "weak";

  const headline =
    impact === "strong"
      ? "Удар проходит — бот не держит твой пик предметов."
      : impact === "weak"
        ? "Слабый импакт: броня/MR/хил бота съедают твой урон."
        : "Средний импакт — один правильный слот сильно поднимет DPS.";

  const botWarn =
    scenario === "phys_armor"
      ? "Если бот респекнется: жди Ветер природы / Зимнюю корону / Господство льда в его деф-слоте."
      : scenario === "mag_resist"
        ? "Респек бота: часто ставит Щит Афины снова или Зимнюю корону под твой бёрст."
        : scenario === "heal_vamp"
          ? "Респек бота: может уйти в Господство льда сам или Щит Афины — смотри 4–5 слот."
          : "Респек бота: Ветер природы / Зимняя корона / Щит Афины — классика против твоего крита.";

  return {
    impact,
    headline,
    tips: tips.slice(0, 3),
    swapFromId,
    swapToId,
    swapLabel:
      swapFromId && swapToId
        ? `${getItem(swapFromId)?.name ?? "слот"} → ${getItem(swapToId)?.name ?? swapToId}`
        : null,
    botWarn,
  };
}

function buildDummy(): CombatStats {
  return {
    maxHp: 1,
    physAtk: 0,
    magPower: 0,
    physDef: 0,
    magDef: 0,
    physPenFlat: 0,
    physPenPct: 0,
    magPenFlat: 0,
    magPenPct: 0,
    critChance: 0,
    critDamage: 2,
    lifesteal: 0,
    spellVamp: 0,
    antiheal: 0,
    aspd: 1,
    skillMult: 1,
    damageType: "phys",
  };
}

export function defaultBuildForHero(hero: HeroDef): string[] {
  const role = hero.roles[0] ?? "gold";
  if (role === "mid") {
    return [
      "arcane_boots",
      "lt",
      "holy_crystal",
      "divine_glaive",
      "fleeting",
      "blood_wings",
    ];
  }
  if (role === "jungle") {
    return [
      "tough_boots",
      "bfury",
      "bod",
      "hunter_strike",
      "malefic_roar",
      "immortality",
    ];
  }
  if (role === "exp") {
    return [
      "warrior_boots",
      "war_axe",
      "bod",
      "queen_wings",
      "bruteforce",
      "immortality",
    ];
  }
  if (role === "roam") {
    return [
      "tough_boots",
      "favor",
      "oracle",
      "athena",
      "antique",
      "immortality",
    ];
  }
  return [
    "swift_boots",
    "dhs",
    "bod",
    "malefic_roar",
    "endless",
    "immortality",
  ];
}

export function applyCoachSwap(
  slots: string[],
  fromId: string | null,
  toId: string | null,
): string[] {
  if (!toId) return slots;
  const next = [...slots];
  if (fromId) {
    const idx = next.findIndex((id) => id === fromId);
    if (idx >= 0) {
      next[idx] = toId;
      return next;
    }
  }
  const empty = next.findIndex((id) => !id);
  if (empty >= 0) {
    next[empty] = toId;
    return next;
  }
  next[Math.min(5, next.length - 1)] = toId;
  return next;
}
