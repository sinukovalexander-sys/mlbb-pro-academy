import itemsJson from "../../data/items.json";
import type { ItemCategory, ItemDef, ThreatArchetype } from "./types";

export const ITEM_CATEGORIES: {
  id: ItemCategory | "all";
  label: string;
}[] = [
  { id: "all", label: "Все" },
  { id: "attack", label: "⚔️ Атака" },
  { id: "magic", label: "🔮 Магия" },
  { id: "defense", label: "🛡️ Защита" },
  { id: "boots", label: "👢 Сапоги" },
  { id: "roam_jungle", label: "🌿 Роум и Лес" },
];

export const ITEMS: ItemDef[] = itemsJson.items as ItemDef[];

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
    recommendedItemIds: ["necklace", "dominance", "sea_halberd", "antique"],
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

export function countItemsByCategory(): Record<string, number> {
  const out: Record<string, number> = {
    all: ITEMS.length,
    attack: 0,
    magic: 0,
    defense: 0,
    boots: 0,
    roam_jungle: 0,
  };
  for (const item of ITEMS) {
    out[item.category] = (out[item.category] ?? 0) + 1;
  }
  return out;
}

/** Поиск по имени, enName, тегам и коуч-тексту. */
export function searchItems(
  query: string,
  category: ItemCategory | "all" = "all",
): ItemDef[] {
  const q = query.trim().toLowerCase();
  return ITEMS.filter((item) => {
    if (category !== "all" && item.category !== category) return false;
    if (!q) return true;
    const hay = [
      item.name,
      item.enName,
      item.statsText,
      item.why,
      item.when,
      item.againstNote,
      item.whyNotAlt,
      ...item.tags,
    ]
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });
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
  if (
    hasWonProc &&
    (threat.id === "crit" || threat.id === "as_hp" || threat.id === "armor_pen")
  ) {
    return Math.min(12, 2.5 + hp / Math.max(dps, 1));
  }

  const ttl = hp / Math.max(dps, 40);
  return Math.round(Math.max(0.8, Math.min(ttl, 18)) * 10) / 10;
}
