import type { ItemDef, ThreatArchetype } from "./types";

export const ITEMS: ItemDef[] = [
  {
    id: "athena",
    name: "Щит Афины",
    cost: 2150,
    hp: 675,
    physDef: 0,
    magDef: 62,
    critRed: 0,
    antiheal: 0,
    tags: ["magic", "shield"],
    why: "Щит съедает взрывной маг. урон (готовый пакет за тик). Идеально против одномоментного убийства.",
    when: "2–3 слот, если враг Ксавьер / Эудора / Кагура — стиль взрывного мага.",
    whyNotAlt:
      "Против Чан'э / Иксии (периодический / постоянный урон) щит тает зря — бери Сияющую броню.",
  },
  {
    id: "radiant",
    name: "Сияющая броня",
    cost: 2000,
    hp: 950,
    physDef: 0,
    magDef: 52,
    critRed: 0,
    antiheal: 0,
    tags: ["magic", "dot"],
    why: "Реген и маг. защита против постоянного магического урона.",
    when: "Ранний деф против периодического маг. урона и постоянного давления.",
    whyNotAlt: "Против чистого взрывного пакета (комбо Эудоры) Щит Афины съест урон лучше.",
  },
  {
    id: "antique",
    name: "Древняя кираса",
    cost: 2170,
    hp: 920,
    physDef: 54,
    magDef: 0,
    critRed: 0,
    antiheal: 0,
    tags: ["phys", "as"],
    why: "Режет скорость атаки и физ. урон — контрит керри на скорости атаки и %ХП.",
    when: "Против Клода / Ваньвань / Иритель после первого кора угрозы.",
    whyNotAlt: "Против крит-ваншота без скорости атаки лучше Сумеречная броня / Ветер природы на керри.",
  },
  {
    id: "twilight",
    name: "Сумеречная броня",
    cost: 2100,
    hp: 800,
    physDef: 50,
    magDef: 0,
    critRed: 0,
    antiheal: 0,
    tags: ["phys", "oneshot"],
    why: "Кэп урона за удар — спасает от критов и пакетов убийцы.",
    when: "Когда тебя убивают за 1–2 удара, не за 10.",
    whyNotAlt: "Против долгого физ. ДПС лучше Древняя кираса / Шипованная броня.",
  },
  {
    id: "blade_armor",
    name: "Шипованная броня",
    cost: 1900,
    hp: 0,
    physDef: 90,
    magDef: 0,
    critRed: 20,
    antiheal: 0,
    tags: ["crit", "reflect"],
    why: "Снижение крита + отражение. Сборки в крит бьют сами себя.",
    when: "Против Лейлы / Москова / Мелиссы на сборке в крит.",
    whyNotAlt: "Мало ХП — на танках часто лучше Сумеречная броня + слот на здоровье.",
  },
  {
    id: "won",
    name: "Ветер природы",
    cost: 1910,
    hp: 0,
    physDef: 0,
    magDef: 0,
    critRed: 0,
    antiheal: 0,
    tags: ["immune", "phys"],
    why: "Иммун к физ. урону на кнопку — обязательный скилл-предмет керри.",
    when: "Слот 3–4 на линии золота против физ. фокуса.",
    whyNotAlt: "Не спасает от магии. Против Горда / Чан'э нужен маг. деф.",
  },
  {
    id: "necklace",
    name: "Ожерелье Дюранса",
    cost: 2010,
    hp: 0,
    physDef: 0,
    magDef: 0,
    critRed: 0,
    antiheal: 50,
    tags: ["antiheal", "magic"],
    why: "50% антихила в маг. слоте. Режет Эстеса / Ангелу / вамп.",
    when: "До 3-го крупного тимфайта, не в 6 слот.",
    whyNotAlt: "Поздний антихил = вы уже проиграли два эйса.",
  },
  {
    id: "dominance",
    name: "Господство льда",
    cost: 2010,
    hp: 0,
    physDef: 0,
    magDef: 0,
    critRed: 0,
    antiheal: 55,
    tags: ["antiheal", "phys", "as"],
    why: "Антихил + режет скорость атаки и щиты. Универсал против хила и физ. урона.",
    when: "Танки / файты против хила и керри на скорости атаки.",
    whyNotAlt: "На чистом маге чаще удобнее Ожерелье Дюранса по слотам.",
  },
  {
    id: "oracle",
    name: "Оракул",
    cost: 2150,
    hp: 850,
    physDef: 0,
    magDef: 42,
    critRed: 0,
    antiheal: 0,
    tags: ["shield", "hybrid"],
    why: "Усиливает щиты и реген — силён на героях со щитами и против смешанного урона.",
    when: "Если твой кит на щитах (Чип, Гатоткача и т.п.).",
    whyNotAlt: "Не заменяет антихил. Против Эстеса всё равно нужны Ожерелье Дюранса / Господство льда.",
  },
  {
    id: "immortality",
    name: "Бессмертие",
    cost: 2120,
    hp: 800,
    physDef: 40,
    magDef: 0,
    critRed: 0,
    antiheal: 0,
    tags: ["revive"],
    why: "Второй шанс в позднем тимфайте. Меняет номер после фокуса.",
    when: "5–6 слот, когда один фокус решает трон.",
    whyNotAlt: "Рано Бессмертие вместо антихила / дефа = всё равно умираешь дважды бесполезно.",
  },
  {
    id: "queen_wings",
    name: "Крылья королевы",
    cost: 2250,
    hp: 900,
    physDef: 0,
    magDef: 0,
    critRed: 0,
    antiheal: 0,
    tags: ["sustain", "fighter"],
    why: "Дрен на низком ХП — линия опыта / файтер выживает в продлённом трейде.",
    when: "Против физ. сустейна и длинных файтов на линии.",
    whyNotAlt: "Против чистого взрывного маг. урона лучше Щит Афины / Сияющая броня.",
  },
  {
    id: "bruteforce",
    name: "Кираса грубой силы",
    cost: 1870,
    hp: 550,
    physDef: 45,
    magDef: 0,
    critRed: 0,
    antiheal: 0,
    tags: ["phys", "stack"],
    why: "Стеки дефа + мобильность для входа. Хорош инициирующим.",
    when: "Ранний слот на роуме / линии опыта против физ. урона.",
    whyNotAlt: "Не держит крит-пакет — добавь Сумеречную / Шипованную позже.",
  },
];

export const THREATS: ThreatArchetype[] = [
  {
    id: "crit",
    name: "Криты / ваншоты",
    description:
      "Лейла в крит, Москов, убийца на сборке в крит — убийство за 1–2 удара.",
    recommendedItemIds: ["blade_armor", "twilight", "won", "immortality"],
    focusDps: 420,
  },
  {
    id: "as_hp",
    name: "Скорость атаки + %ХП",
    description:
      "Клод, Ваньвань, Иритель — долгий физ. урон по максимальному ХП.",
    recommendedItemIds: ["antique", "dominance", "bruteforce", "twilight"],
    focusDps: 280,
  },
  {
    id: "burst_magic",
    name: "Взрывной маг. урон",
    description: "Эудора, Кагура, Лиан — пакет урона за секунду.",
    recommendedItemIds: ["athena", "oracle", "immortality", "radiant"],
    focusDps: 480,
  },
  {
    id: "dot_magic",
    name: "Периодический маг. урон",
    description:
      "Чан'э, давление Иксии, постоянный маг. урон без одного пакета.",
    recommendedItemIds: ["radiant", "oracle", "athena", "necklace"],
    focusDps: 260,
  },
  {
    id: "heal_vamp",
    name: "Хил / вамп",
    description: "Эстес, Ангела, вамп-файтеры — откат ХП в тимфайте.",
    recommendedItemIds: ["necklace", "dominance", "antique", "athena"],
    focusDps: 240,
  },
  {
    id: "armor_pen",
    name: "Бронепробитие / ваншоты",
    description:
      "Высокое пробитие, ощущение чистого урона, игнор сырого дефа.",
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
