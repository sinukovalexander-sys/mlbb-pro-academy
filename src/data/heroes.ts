import type {
  HeroDef,
  ProComp,
  RoleId,
  Synergy,
  TopComp,
} from "./types";
import {
  validateAndSortProComp,
  validateAndSortTopComp,
} from "@/lib/compValidation";
import heroesJson from "../../data/heroes.json";

export const HEROES: HeroDef[] = (heroesJson.heroes as HeroDef[]).map((h) => ({
  ...h,
  counters: h.counters?.length
    ? h.counters
    : (h.hardCounters || []).map((x) => x.name),
  counteredBy: h.counteredBy?.length
    ? h.counteredBy
    : (h.weakTo || []).map((x) => x.name),
  tip: h.tip || h.coachTip,
}));

export const SYNERGIES: Synergy[] = [
  {
    id: "syn-1",
    heroes: ["Атлас", "Ксавьер", "Иксия"],
    combo:
      "Ульта Атласа → зона / ульта Ксавьера в стек → ульта Иксии по обездвиженным.",
    timing: "С 4–5 уровня Атласа и готовой ульты Ксавьера. На черепахе / лорде.",
  },
  {
    id: "syn-2",
    heroes: ["Тигрил", "Валир", "Теризла"],
    combo: "Сет Тигрила → откид + ульта Валира → ульта Теризлы в кучу.",
    timing: "Тимфайт после 6 мин, узкие проходы у ямы лорда.",
  },
  {
    id: "syn-3",
    heroes: ["Ангела", "Фанни"],
    combo: "Линк Ангелы на Фанни → полный кайт / дайв без страха фокуса.",
    timing: "Снежный ком 3–8 мин. Линк до входа, не после половины ХП.",
  },
  {
    id: "syn-4",
    heroes: ["Чип", "Лейла", "Чу"],
    combo: "Портал Чипа на фланг → кик Чу по ключу → бесконечный урон Лейлы.",
    timing: "После 8 мин, когда Лейла на 3+ слотах.",
  },
  {
    id: "syn-5",
    heroes: ["Дигги", "Эстес", "Карри"],
    combo:
      "Дигги съедает инициацию → хил Эстеса → Карри спокойно пилит танков.",
    timing:
      "Поздние тимфайты. Антихил врага — главный риск, копируйте Господство льда сами.",
  },
  {
    id: "syn-6",
    heroes: ["Эстес", "Фредринн", "Баратс", "Руби"],
    combo: "Хил Эстеса на ХП-фронт — враг обязан антихил или проигрывает долгий файт.",
    timing: "С 4 ур. Эстеса до покупки антихила врагом.",
  },
];

/**
 * Top-10 турнирных / про связок (MPL / M-Series стиль).
 * У каждого компа явные слоты: ровно 1× roam/jungle/mid/gold/exp.
 */
const TOP_COMPS_PRO_RAW: TopComp[] = [
  {
    id: "pro-1",
    name: "Стек у объекта",
    source: "pro",
    slots: [
      { heroId: "atlas", role: "roam" },
      { heroId: "ling", role: "jungle" },
      { heroId: "xavier", role: "mid" },
      { heroId: "ixia", role: "gold" },
      { heroId: "terizla", role: "exp" },
    ],
    strength: "S+",
    comment:
      "Классика MPL у черепахи/лорда: ульта Атласа → зона Ксавьера → добив Иксии/Линга.",
    tags: ["тимфайт", "объекты", "стек"],
  },
  {
    id: "pro-2",
    name: "Снежный ком",
    source: "pro",
    slots: [
      { heroId: "angela", role: "roam" },
      { heroId: "fanny", role: "jungle" },
      { heroId: "valir", role: "mid" },
      { heroId: "layla", role: "gold" },
      { heroId: "chou", role: "exp" },
    ],
    strength: "S+",
    comment:
      "Турнирный сноуболл до 8 мин: инвады Фанни под Ангелой, Чу на эксп кикает ключ, Лейла ломает башни.",
    tags: ["сноуболл", "ранняя", "инвад"],
  },
  {
    id: "pro-3",
    name: "Протект гиперкерри",
    source: "pro",
    slots: [
      { heroId: "khufra", role: "roam" },
      { heroId: "fredrinn", role: "jungle" },
      { heroId: "estes", role: "mid" },
      { heroId: "karrie", role: "gold" },
      { heroId: "ruby", role: "exp" },
    ],
    strength: "S+",
    comment:
      "Protect carry из про-драфтов: Хуфра гасит рывки, Эстес на миде держит Карри, Руби тянет вход.",
    tags: ["протект", "лейт", "гиперкерри"],
  },
  {
    id: "pro-4",
    name: "Зона + портал",
    source: "pro",
    slots: [
      { heroId: "chip", role: "roam" },
      { heroId: "baxia", role: "jungle" },
      { heroId: "yve", role: "mid" },
      { heroId: "brody", role: "gold" },
      { heroId: "arlott", role: "exp" },
    ],
    strength: "S",
    comment:
      "Зональный контроль M-Series: ульта Ив на яме, портал Чипа на фланг, Баксия темпит объекты.",
    tags: ["зона", "портал", "контроль"],
  },
  {
    id: "pro-5",
    name: "Дайв бэклайна",
    source: "pro",
    slots: [
      { heroId: "angela", role: "roam" },
      { heroId: "ling", role: "jungle" },
      { heroId: "kagura", role: "mid" },
      { heroId: "wanwan", role: "gold" },
      { heroId: "benedetta", role: "exp" },
    ],
    strength: "S",
    comment:
      "Дайв бэклайна как в плей-офф: Линг + Кагура рвут линию, Ангела на дайвере, Ванван закрывает.",
    tags: ["дайв", "сноуболл", "башни"],
  },
  {
    id: "pro-6",
    name: "Хил-фронт",
    source: "pro",
    slots: [
      { heroId: "floryn", role: "roam" },
      { heroId: "barats", role: "jungle" },
      { heroId: "estes", role: "mid" },
      { heroId: "claude", role: "gold" },
      { heroId: "fredrinn", role: "exp" },
    ],
    strength: "S",
    comment:
      "Долгий хил-фронт: Флорин + Эстес держат танков, Клод фармит и закрывает трон после спайка.",
    tags: ["хил", "фронт", "марафон"],
  },
  {
    id: "pro-7",
    name: "Быстрый пуш",
    source: "pro",
    slots: [
      { heroId: "lolita", role: "roam" },
      { heroId: "joy", role: "jungle" },
      { heroId: "change", role: "mid" },
      { heroId: "beatrix", role: "gold" },
      { heroId: "cici", role: "exp" },
    ],
    strength: "S",
    comment:
      "Пуш-комп турниров: Чан'э + Беатрикс ломают волны, Джой ротирует, Лолита гасит ответный дайв.",
    tags: ["пуш", "волны", "трон"],
  },
  {
    id: "pro-8",
    name: "Анти-дайв деф",
    source: "pro",
    slots: [
      { heroId: "diggie", role: "roam" },
      { heroId: "roger", role: "jungle" },
      { heroId: "nana", role: "mid" },
      { heroId: "melissa", role: "gold" },
      { heroId: "phoveus", role: "exp" },
    ],
    strength: "S",
    comment:
      "Глубокий деф хайграунда: Дигги съедает ульты, Фовеус наказывает рывки, Мелисса + Нана держат зону.",
    tags: ["деф", "контра", "хайграунд"],
  },
  {
    id: "pro-9",
    name: "Сплит-давление",
    source: "pro",
    slots: [
      { heroId: "mathilda", role: "roam" },
      { heroId: "hayabusa", role: "jungle" },
      { heroId: "harith", role: "mid" },
      { heroId: "brody", role: "gold" },
      { heroId: "arlott", role: "exp" },
    ],
    strength: "A",
    comment:
      "Сплит и пики по карте: Арлотт/Харит тянут внимание, Хаябуса забирает одиночек, Матильда связывает.",
    tags: ["сплит", "карта", "пик"],
  },
  {
    id: "pro-10",
    name: "Пик одиночек",
    source: "pro",
    slots: [
      { heroId: "franco", role: "roam" },
      { heroId: "gusion", role: "jungle" },
      { heroId: "pharsa", role: "mid" },
      { heroId: "wanwan", role: "gold" },
      { heroId: "hilda", role: "exp" },
    ],
    strength: "A",
    comment:
      "Хук → бурст как в бустерах MPL: Франко ловит, Гусион/Фарса добивают, Ванван закрывает файты.",
    tags: ["пик", "сноуболл", "хук"],
  },
];

/**
 * Top-10 связок Академии — учебные составы «на каждую позицию»,
 * тоже строго 1 герой на роль.
 */
const TOP_COMPS_ACADEMY_RAW: TopComp[] = [
  {
    id: "acad-1",
    name: "Школа стека",
    source: "academy",
    slots: [
      { heroId: "tigreal", role: "roam" },
      { heroId: "leomord", role: "jungle" },
      { heroId: "xavier", role: "mid" },
      { heroId: "ixia", role: "gold" },
      { heroId: "terizla", role: "exp" },
    ],
    strength: "S+",
    comment:
      "Урок тимфайта: сет Тигрила → зона Ксавьера → ульта Теризлы. Учись ждать номер у объекта.",
    tags: ["учеба", "тимфайт", "стек"],
  },
  {
    id: "acad-2",
    name: "Роум-сейв + гипер",
    source: "academy",
    slots: [
      { heroId: "diggie", role: "roam" },
      { heroId: "lancelot", role: "jungle" },
      { heroId: "yve", role: "mid" },
      { heroId: "layla", role: "gold" },
      { heroId: "uranus", role: "exp" },
    ],
    strength: "S",
    comment:
      "Как играть сейв-роум: Дигги ест инициацию, Лейла фармит без смертей, Уран держит давление экспа.",
    tags: ["учеба", "роум", "гиперкерри"],
  },
  {
    id: "acad-3",
    name: "Лес-инвад",
    source: "academy",
    slots: [
      { heroId: "angela", role: "roam" },
      { heroId: "fanny", role: "jungle" },
      { heroId: "valir", role: "mid" },
      { heroId: "moskov", role: "gold" },
      { heroId: "chou", role: "exp" },
    ],
    strength: "S+",
    comment:
      "Темп леса: Ангела только на Фанни до 8 мин, Чу на эксп открывает кик, Москов добивает башни.",
    tags: ["учеба", "лес", "инвад"],
  },
  {
    id: "acad-4",
    name: "Мид-зона",
    source: "academy",
    slots: [
      { heroId: "lolita", role: "roam" },
      { heroId: "fredrinn", role: "jungle" },
      { heroId: "novaria", role: "mid" },
      { heroId: "granger", role: "gold" },
      { heroId: "yuzhong", role: "exp" },
    ],
    strength: "S",
    comment:
      "Мид как дирижёр: Новария даёт вижн и зону, Лолита гасит скиллы, Фредринн темпит черепаху.",
    tags: ["учеба", "мид", "зона"],
  },
  {
    id: "acad-5",
    name: "Золото под щитом",
    source: "academy",
    slots: [
      { heroId: "lolita", role: "roam" },
      { heroId: "baxia", role: "jungle" },
      { heroId: "estes", role: "mid" },
      { heroId: "karrie", role: "gold" },
      { heroId: "ruby", role: "exp" },
    ],
    strength: "S",
    comment:
      "Протект на золоте: Лолита/Эстес держат Карри, Баксия ускоряет ротации на объект.",
    tags: ["учеба", "золото", "протект"],
  },
  {
    id: "acad-6",
    name: "Эксп-давление",
    source: "academy",
    slots: [
      { heroId: "chip", role: "roam" },
      { heroId: "joy", role: "jungle" },
      { heroId: "change", role: "mid" },
      { heroId: "beatrix", role: "gold" },
      { heroId: "cici", role: "exp" },
    ],
    strength: "S",
    comment:
      "Урок экспа: Чичи ломает башню, Чип порталит на давление, Чан'э + Беатрикс пушат остальные линии.",
    tags: ["учеба", "опыт", "пуш"],
  },
  {
    id: "acad-7",
    name: "Танковый фронт",
    source: "academy",
    slots: [
      { heroId: "minotaur", role: "roam" },
      { heroId: "barats", role: "jungle" },
      { heroId: "lunox", role: "mid" },
      { heroId: "claude", role: "gold" },
      { heroId: "fredrinn", role: "exp" },
    ],
    strength: "A",
    comment:
      "Фронт не умирает: Минотавр + Баратс/Фредринн держат номер, Лунокс и Клод бьют из-за спины.",
    tags: ["учеба", "фронт", "хил"],
  },
  {
    id: "acad-8",
    name: "Блок входа",
    source: "academy",
    slots: [
      { heroId: "khufra", role: "roam" },
      { heroId: "alpha", role: "jungle" },
      { heroId: "pharsa", role: "mid" },
      { heroId: "natan", role: "gold" },
      { heroId: "guinevere", role: "exp" },
    ],
    strength: "A",
    comment:
      "Хуфра только роум: блок рывков на Натана, Альфа темпит, Гвиневра наказывает стек.",
    tags: ["учеба", "роум", "блок"],
  },
  {
    id: "acad-9",
    name: "Ассасин-темп",
    source: "academy",
    slots: [
      { heroId: "mathilda", role: "roam" },
      { heroId: "hayabusa", role: "jungle" },
      { heroId: "kagura", role: "mid" },
      { heroId: "irithel", role: "gold" },
      { heroId: "paquito", role: "exp" },
    ],
    strength: "A",
    comment:
      "Темп через пики: Матильда связывает вход, Хаябуса/Кагура убивают ключ, Иритель фармит спокойно.",
    tags: ["учеба", "лес", "пик"],
  },
  {
    id: "acad-10",
    name: "Контра-инициация",
    source: "academy",
    slots: [
      { heroId: "franco", role: "roam" },
      { heroId: "martis", role: "jungle" },
      { heroId: "nana", role: "mid" },
      { heroId: "melissa", role: "gold" },
      { heroId: "phoveus", role: "exp" },
    ],
    strength: "A",
    comment:
      "Ответ на дайв: хук Франко → контроль Наны, Фовеус наказывает прыжки, Мелисса держит хайграунд.",
    tags: ["учеба", "контра", "деф"],
  },
];

export const TOP_COMPS_PRO: TopComp[] =
  TOP_COMPS_PRO_RAW.map(validateAndSortTopComp);
export const TOP_COMPS_ACADEMY: TopComp[] =
  TOP_COMPS_ACADEMY_RAW.map(validateAndSortTopComp);
/** Все Top-компы (про + академия) — для каталога / фильтров */
export const TOP_COMPS: TopComp[] = [...TOP_COMPS_PRO, ...TOP_COMPS_ACADEMY];

const PRO_COMPS_RAW: ProComp[] = [
  {
    id: "comp-tf",
    name: "Доминация тимфайта",
    strategy: "teamfight",
    slots: [
      { heroId: "atlas", role: "roam" },
      { heroId: "ling", role: "jungle" },
      { heroId: "xavier", role: "mid" },
      { heroId: "ixia", role: "gold" },
      { heroId: "terizla", role: "exp" },
    ],
    early:
      "Приоритет черепахи через мид + лес. Атлас не ультирует рано — копит для 5 на 5.",
    mid: "Форс файты у объектов. Зона Ксавьера на входе. Иксия никогда не первая.",
    late:
      "Стек-ульта Атласа решает трон. Не сплитай без номера — ваш винкондишн 5 на 5.",
  },
  {
    id: "comp-snow",
    name: "Быстрый снежный ком",
    strategy: "snowball",
    slots: [
      { heroId: "angela", role: "roam" },
      { heroId: "fanny", role: "jungle" },
      { heroId: "valir", role: "mid" },
      { heroId: "layla", role: "gold" },
      { heroId: "chou", role: "exp" },
    ],
    early:
      "Инвады и ганки до 5 мин. Ангела на Фанни. Лейла только фармит под сейвом. Чу — эксп, не второй роум.",
    mid: "Ломайте башни сразу после киллов. Не давайте врагу отдышаться к 8 мин.",
    late:
      "Если ком не собрали — играйте от Лейлы и сейвов. Не форсите 1 на 5 на Фанни.",
  },
  {
    id: "comp-prot",
    name: "Протект гиперкерри",
    strategy: "protect",
    slots: [
      { heroId: "khufra", role: "roam" },
      { heroId: "fredrinn", role: "jungle" },
      { heroId: "estes", role: "mid" },
      { heroId: "karrie", role: "gold" },
      { heroId: "ruby", role: "exp" },
    ],
    early:
      "Чистый фарм Карри. Хуфра — единственный роум, блокирует рывки. Эстес на миде хилит.",
    mid: "Берите объекты только если Карри на спайке. Фредринн темпит фронт.",
    late:
      "Стейк вокруг Карри. Антихил у врага ожидайте — копируйте Господство льда / Ожерелье Дюранса.",
  },
  {
    id: "comp-tf2",
    name: "Зональный контроль",
    strategy: "teamfight",
    slots: [
      { heroId: "chip", role: "roam" },
      { heroId: "baxia", role: "jungle" },
      { heroId: "yve", role: "mid" },
      { heroId: "brody", role: "gold" },
      { heroId: "arlott", role: "exp" },
    ],
    early: "Варды и приоритет мида. Чип готовит ротации, Баксия темпит.",
    mid: "Ульта Ив на черепаху / лорда. Портал Чипа только с номером.",
    late: "Портал на фланг базы. Не инициируйте втёмную на хайграунде.",
  },
  {
    id: "comp-snow2",
    name: "Дайв бэклайна",
    strategy: "snowball",
    slots: [
      { heroId: "angela", role: "roam" },
      { heroId: "ling", role: "jungle" },
      { heroId: "xavier", role: "mid" },
      { heroId: "wanwan", role: "gold" },
      { heroId: "chou", role: "exp" },
    ],
    early: "Линг ищет мид/золото. Чу на эксп кикает, Ксавьер пушит и ротирует.",
    mid: "Кик / дайв ключа → быстрая башня. Не затягивайте без спайка.",
    late:
      "Один пиккер всё ещё работает, но Бессмертие на ключевых — обязательно.",
  },
  {
    id: "comp-heal",
    name: "Хил-фронт",
    strategy: "protect",
    slots: [
      { heroId: "floryn", role: "roam" },
      { heroId: "fredrinn", role: "jungle" },
      { heroId: "estes", role: "mid" },
      { heroId: "claude", role: "gold" },
      { heroId: "barats", role: "exp" },
    ],
    early: "Фарм Фредринна/Баратса. Эстес на миде не светится. Клод чистый фарм.",
    mid: "Долгие файты у объекта пока нет антихила. Флорин линкует фронт.",
    late: "Если враг собрал антихил — короткие пики, не марафон в открытом поле.",
  },
];

export const PRO_COMPS: ProComp[] = PRO_COMPS_RAW.map(validateAndSortProComp);

export function getHero(name: string): HeroDef | undefined {
  const q = name.toLowerCase();
  return HEROES.find(
    (h) =>
      h.name.toLowerCase() === q ||
      h.id === q ||
      (h as HeroDef & { enName?: string }).enName?.toLowerCase() === q,
  );
}

export function heroesByRole(role: RoleId): HeroDef[] {
  return HEROES.filter((h) => h.roles.includes(role));
}

export function searchHeroes(query: string): HeroDef[] {
  const q = query.trim().toLowerCase();
  if (!q) return HEROES;
  return HEROES.filter((h) => {
    const en = (h as HeroDef & { enName?: string }).enName?.toLowerCase() || "";
    return (
      h.name.toLowerCase().includes(q) ||
      h.id.includes(q) ||
      en.includes(q)
    );
  });
}

export function tierOf(hero: HeroDef): HeroDef["tier"] {
  return hero.tier;
}

export const HERO_COUNT = HEROES.length;
