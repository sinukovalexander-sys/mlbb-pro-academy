export type RoleId = "roam" | "mid" | "jungle" | "gold" | "exp";

export type TimingId =
  | "start"
  | "turtle_setup"
  | "first_turtle"
  | "lord"
  | "late";

export interface RoleMeta {
  id: RoleId;
  name: string;
  short: string;
  color: string;
  focus: string;
}

export interface MapPoint {
  id: string;
  x: number;
  y: number;
  label: string;
  kind:
    | "tower"
    | "bush"
    | "buff"
    | "turtle"
    | "lord"
    | "base"
    | "river"
    | "lane";
}

export interface ChipPosition {
  id: string;
  label: string;
  team: "ally" | "enemy" | "you";
  x: number;
  y: number;
}

export interface CoachBeat {
  must: string;
  minimap: string;
  why: string;
  mistake: string;
}

export interface TimingBeat {
  timingId: TimingId;
  label: string;
  clock: string;
  chips: ChipPosition[];
  byRole: Record<RoleId, CoachBeat>;
}

export interface GuideSection {
  title: string;
  level: number;
  body: string[];
}

export interface RoleGuide {
  roleId: RoleId;
  title: string;
  summary: string;
  sections: GuideSection[];
}

export interface TrainerCase {
  id: string;
  roleId: RoleId;
  title: string;
  situation: string;
  correctZoneIds: string[];
  options?: { id: string; label: string; correct: boolean }[];
  explainCorrect: string;
  explainWrong: string;
}

export type ThreatId =
  | "crit"
  | "as_hp"
  | "burst_magic"
  | "dot_magic"
  | "heal_vamp"
  | "armor_pen";

export type ItemCategory =
  | "attack"
  | "magic"
  | "defense"
  | "boots"
  | "roam_jungle";

export interface ItemDef {
  id: string;
  name: string;
  /** English catalog name for asset matching / patch merge */
  enName: string;
  category: ItemCategory;
  cost: number;
  hp: number;
  physDef: number;
  magDef: number;
  critRed: number;
  antiheal: number;
  /** Краткая строка статов для карточки */
  statsText: string;
  /** Теги + ключевые слова поиска (хил, криты, маг…) */
  tags: string[];
  /** 🎯 Для чего нужен */
  why: string;
  /** ⏰ Когда брать */
  when: string;
  /** id героев из HEROES, против которых мастхэв */
  againstHeroIds: string[];
  /** 😈 Доп. текст «против кого» */
  againstNote: string;
  /** ⚠️ Когда НЕ брать + чем заменить */
  whyNotAlt: string;
}

export interface ThreatArchetype {
  id: ThreatId;
  name: string;
  description: string;
  recommendedItemIds: string[];
  focusDps: number;
}

export interface HeroDef {
  id: string;
  name: string;
  roles: RoleId[];
  counters: string[];
  counteredBy: string[];
  vsCounter: string;
  tip: string;
}

export interface Synergy {
  id: string;
  heroes: string[];
  combo: string;
  timing: string;
}

export interface ProComp {
  id: string;
  name: string;
  strategy: "teamfight" | "snowball" | "protect";
  lineup: string[];
  early: string;
  mid: string;
  late: string;
}

export interface TierEntry {
  hero: string;
  role: RoleId;
  tier: "S+" | "S" | "A" | "B";
  note: string;
}

export interface PatchChange {
  target: string;
  type: "buff" | "nerf" | "adjust" | "item";
  text: string;
}
