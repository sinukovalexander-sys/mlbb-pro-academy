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

/** Связь с другим героем (контр / синергия) — всегда через id, не статичный текст чужого героя */
export interface HeroLink {
  id: string;
  name: string;
  note: string;
}

export interface HeroDef {
  id: string;
  name: string;
  /** English catalog name (icons / search) */
  enName?: string;
  roles: RoleId[];
  /** Тир текущего патча для драфт-панели */
  tier: "S+" | "S" | "A" | "B";
  /** Кого жёстко контрит */
  hardCounters: HeroLink[];
  /** Кто контрит этого героя (банить / бояться) */
  weakTo: HeroLink[];
  /** Лучшие связки: 4 тиммейта → полный состав 5 (ядро + 4) */
  synergies: HeroLink[];
  /** Пауэр-спайки и тайминги */
  powerSpikes: string[];
  /** Главный совет тренера */
  coachTip: string;
  /** @deprecated совместимость модалок — имена из hardCounters */
  counters: string[];
  /** @deprecated совместимость — имена из weakTo */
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

/** Слот в 5v5: герой + роль в этом составе (не primary из БД) */
export interface CompSlot {
  heroId: string;
  role: RoleId;
}

export type CompSource = "pro" | "academy";

export interface ProComp {
  id: string;
  name: string;
  strategy: "teamfight" | "snowball" | "protect";
  /** Ровно 5 слотов: roam/jungle/mid/gold/exp без дублей */
  slots: CompSlot[];
  early: string;
  mid: string;
  late: string;
}

/** Полная 5v5 связка патча с явной ролью на каждого героя */
export interface TopComp {
  id: string;
  name: string;
  /** Ровно 5 слотов — по одному на роль; порядок отображения: роум→лес→мид→золото→опыт */
  slots: CompSlot[];
  strength: "S+" | "S" | "A";
  /** Одна строка: для чего комп силён */
  comment: string;
  tags?: string[];
  /** Турнирные (про) или Академия */
  source: CompSource;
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
