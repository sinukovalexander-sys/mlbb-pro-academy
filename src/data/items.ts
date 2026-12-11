import type { ItemDef, ThreatArchetype } from "./types";

export const ITEMS: ItemDef[] = [
  {
    id: "athena",
    name: "Athena's Shield",
    cost: 2150,
    hp: 675,
    physDef: 0,
    magDef: 62,
    critRed: 0,
    antiheal: 0,
    tags: ["magic", "shield"],
    why: "Щит съедает burst-магию (готовый урон за тик). Идеально vs одномоментный килл.",
    when: "2–3 слот, если враг Xavier/Eudora/Kagura стиля burst.",
    whyNotAlt:
      "Vs Chang'e/Ixia (DoT/постоянный урон) щит тает зря — бери Radiant Armor.",
  },
  {
    id: "radiant",
    name: "Radiant Armor",
    cost: 2000,
    hp: 950,
    physDef: 0,
    magDef: 52,
    critRed: 0,
    antiheal: 0,
    tags: ["magic", "dot"],
    why: "Реген и маг.деф против постоянного магического урона.",
    when: "Ранний деф vs DoT маг-керри и постоянный poke.",
    whyNotAlt: "Vs чистый burst (Eudora combo) Athena съест пакет лучше.",
  },
  {
    id: "antique",
    name: "Antique Cuirass",
    cost: 2170,
    hp: 920,
    physDef: 54,
    magDef: 0,
    critRed: 0,
    antiheal: 0,
    tags: ["phys", "as"],
    why: "Режет ATK Speed и физ.урон — контрит AS+%HP керри.",
    when: "Vs Claude/Wanwan/Irithel после первого кора угрозы.",
    whyNotAlt: "Vs crit-oneshot без AS лучше Twilight/WoN на керри.",
  },
  {
    id: "twilight",
    name: "Twilight Armor",
    cost: 2100,
    hp: 800,
    physDef: 50,
    magDef: 0,
    critRed: 0,
    antiheal: 0,
    tags: ["phys", "oneshot"],
    why: "Кэп урона за удар — спасает от crit/ассасин пакетов.",
    when: "Когда тебя убивают за 1–2 удара, не за 10.",
    whyNotAlt: "Vs долгий AS-DPS Antique/Blade Armor выгоднее.",
  },
  {
    id: "blade_armor",
    name: "Blade Armor",
    cost: 1900,
    hp: 0,
    physDef: 90,
    magDef: 0,
    critRed: 20,
    antiheal: 0,
    tags: ["crit", "reflect"],
    why: "Crit reduction + reflect. Crit-сборки бьют себя.",
    when: "Vs Layla/Moskov/Melissa crit path.",
    whyNotAlt: "Мало HP — на танках часто лучше Twilight+HP слот.",
  },
  {
    id: "won",
    name: "Wind of Nature",
    cost: 1910,
    hp: 0,
    physDef: 0,
    magDef: 0,
    critRed: 0,
    antiheal: 0,
    tags: ["immune", "phys"],
    why: "Иммун к физ.урону на кнопку — обязательный скилл-айтем керри.",
    when: "Слот 3–4 на голде vs физ. фокус.",
    whyNotAlt: "Не спасает от магии. Vs Gord/Chang'e нужен маг.деф.",
  },
  {
    id: "necklace",
    name: "Necklace of Durance",
    cost: 2010,
    hp: 0,
    physDef: 0,
    magDef: 0,
    critRed: 0,
    antiheal: 50,
    tags: ["antiheal", "magic"],
    why: "50% antiheal в маг. слоте. Режет Estes/Angela/vamp.",
    when: "До 3-го крупного файтаха, не в 6 слот.",
    whyNotAlt: "Поздний антихил = вы уже проиграли два эйса.",
  },
  {
    id: "dominance",
    name: "Dominance Ice",
    cost: 2010,
    hp: 0,
    physDef: 0,
    magDef: 0,
    critRed: 0,
    antiheal: 55,
    tags: ["antiheal", "phys", "as"],
    why: "Антихил + режет AS/щиты. Универсал vs heal+физ.",
    when: "Танки/файты vs heal и AS керри.",
    whyNotAlt: "На чистому магу чаще Necklace удобнее по слотам.",
  },
  {
    id: "oracle",
    name: "Oracle",
    cost: 2150,
    hp: 850,
    physDef: 0,
    magDef: 42,
    critRed: 0,
    antiheal: 0,
    tags: ["shield", "hybrid"],
    why: "Усиливает щиты/реген — силён на shield-героях и vs mixed.",
    when: "Если твой кит на щитах (Chip, Gatot, и т.п.).",
    whyNotAlt: "Не заменяет antiheal. Vs Estes всё равно нужен Durance/Ice.",
  },
  {
    id: "immortality",
    name: "Immortality",
    cost: 2120,
    hp: 800,
    physDef: 40,
    magDef: 0,
    critRed: 0,
    antiheal: 0,
    tags: ["revive"],
    why: "Второй шанс в лейт-файтахе. Меняет номер после фокуса.",
    when: "5–6 слот, когда один фокус решает трон.",
    whyNotAlt: "Рано Immortality вместо антихила/дефа = всё равно умираешь дважды бесполезно.",
  },
  {
    id: "queen_wings",
    name: "Queen's Wings",
    cost: 2250,
    hp: 900,
    physDef: 0,
    magDef: 0,
    critRed: 0,
    antiheal: 0,
    tags: ["sustain", "fighter"],
    why: "Дрен на низком ХП — эксп/файтер выживает в продлённом трейде.",
    when: "Vs sustain-физ и длинные файты на линии.",
    whyNotAlt: "Vs чистый magic burst лучше Athena/Radiant.",
  },
  {
    id: "bruteforce",
    name: "Brute Force Breastplate",
    cost: 1870,
    hp: 550,
    physDef: 45,
    magDef: 0,
    critRed: 0,
    antiheal: 0,
    tags: ["phys", "stack"],
    why: "Стеки дефа + мобь для входа. Хорош инициирующим.",
    when: "Ранний слот на роум/эксп vs физ. урон.",
    whyNotAlt: "Не держит crit-пакет — добавь Twilight/Blade позже.",
  },
];

export const THREATS: ThreatArchetype[] = [
  {
    id: "crit",
    name: "Криты / ваншоты",
    description: "Layla crit, Moskov, assassin crit path — убийство за 1–2 удара.",
    recommendedItemIds: ["blade_armor", "twilight", "won", "immortality"],
    focusDps: 420,
  },
  {
    id: "as_hp",
    name: "AS + %HP",
    description: "Claude, Wanwan, Irithel — долгий физ. DPS по максимальному ХП.",
    recommendedItemIds: ["antique", "dominance", "bruteforce", "twilight"],
    focusDps: 280,
  },
  {
    id: "burst_magic",
    name: "Burst-магия",
    description: "Eudora, Kagura, Lian — пакет урона в секунду.",
    recommendedItemIds: ["athena", "oracle", "immortality", "radiant"],
    focusDps: 480,
  },
  {
    id: "dot_magic",
    name: "DoT-магия",
    description: "Chang'e, Ixia poke, постоянный маг. урон без одного пакета.",
    recommendedItemIds: ["radiant", "oracle", "athena", "necklace"],
    focusDps: 260,
  },
  {
    id: "heal_vamp",
    name: "Хил / вамп",
    description: "Estes, Angela, vamp fighters — откат ХП в файтахе.",
    recommendedItemIds: ["necklace", "dominance", "antique", "athena"],
    focusDps: 240,
  },
  {
    id: "armor_pen",
    name: "Бронепен / ваншоты",
    description: "Высокий pen, True Damage ощущение, игнор сырого дефа.",
    recommendedItemIds: ["twilight", "immortality", "won", "queen_wings"],
    focusDps: 400,
  },
];

export function getItem(id: string): ItemDef | undefined {
  return ITEMS.find((i) => i.id === id);
}

/** Грубая оценка TTL под фокусом (сек). */
export function estimateTtl(
  hp: number,
  physDef: number,
  magDef: number,
  critRed: number,
  antiheal: number,
  threat: ThreatArchetype,
  hasWonProc = false,
): number {
  const physMit = 1 - physDef / (physDef + 600);
  const magMit = 1 - magDef / (magDef + 600);
  const critFactor = 1 - Math.min(critRed, 40) / 200;
  const healFactor = 1 + Math.min(antiheal, 60) / 200;

  let dps = threat.focusDps;
  if (threat.id === "crit" || threat.id === "as_hp" || threat.id === "armor_pen") {
    dps *= physMit * critFactor;
  } else if (threat.id === "burst_magic" || threat.id === "dot_magic") {
    dps *= magMit;
  } else {
    dps *= (physMit + magMit) / 2;
  }

  if (threat.id === "heal_vamp") dps *= healFactor;
  if (hasWonProc && (threat.id === "crit" || threat.id === "as_hp" || threat.id === "armor_pen")) {
    return Math.min(12, 2.5 + hp / Math.max(dps, 1));
  }

  const ttl = hp / Math.max(dps, 40);
  return Math.round(Math.max(0.8, Math.min(ttl, 18)) * 10) / 10;
}
