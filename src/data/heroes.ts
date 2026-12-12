import type {
  HeroDef,
  ProComp,
  RoleId,
  Synergy,
  TopComp,
} from "./types";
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

/** Top-10 лучших полных составов 5v5 текущего патча */
export const TOP_COMPS: TopComp[] = [
  {
    id: "top-1",
    name: "Стек-тимфайт",
    heroes: ["atlas", "xavier", "terizla", "ixia", "ling"],
    strength: "S+",
    comment:
      "Доминация тимфайтов у черепахи/лорда: ульта Атласа → зона Ксавьера → добив Иксии/Линга.",
    tags: ["тимфайт", "объекты", "стек"],
  },
  {
    id: "top-2",
    name: "Снежный ком",
    heroes: ["angela", "fanny", "valir", "chou", "layla"],
    strength: "S+",
    comment:
      "Быстрый снежный ком до 8 мин: инвады Фанни под Ангелой, кик Чу, Лейла добивает башни.",
    tags: ["сноуболл", "ранняя", "инвад"],
  },
  {
    id: "top-3",
    name: "Протект гиперкерри",
    heroes: ["diggie", "estes", "yve", "karrie", "khufra"],
    strength: "S+",
    comment:
      "Protect hypercarry: Хуфра/Дигги съедают вход, Эстес держит Карри — пилит танков в лейт.",
    tags: ["протект", "лейт", "гиперкерри"],
  },
  {
    id: "top-4",
    name: "Зона + портал",
    heroes: ["tigreal", "yve", "change", "chip", "brody"],
    strength: "S",
    comment:
      "Зональный контроль и фланг: ульта Ив на яме, портал Чипа, Чан'э пушит волны.",
    tags: ["зона", "портал", "контроль"],
  },
  {
    id: "top-5",
    name: "Дайв бэклайна",
    heroes: ["chou", "ling", "kagura", "angela", "arlott"],
    strength: "S",
    comment:
      "Дайв бэклайна и быстрые башни: кик/стены Линга + Кагура, Ангела на дайвере.",
    tags: ["дайв", "сноуболл", "башни"],
  },
  {
    id: "top-6",
    name: "Хил-фронт",
    heroes: ["estes", "fredrinn", "barats", "claude", "ruby"],
    strength: "S",
    comment:
      "Долгие файты на хиле: Фредринн/Баратс не умирают, Клод фармит и закрывает.",
    tags: ["хил", "фронт", "марафон"],
  },
  {
    id: "top-7",
    name: "Быстрый пуш",
    heroes: ["change", "chip", "beatrix", "joy", "lolita"],
    strength: "S",
    comment:
      "Быстрый пуш линий и трон: Чан'э+Беатрикс ломают волны, Джой/Чип ротируют.",
    tags: ["пуш", "волны", "трон"],
  },
  {
    id: "top-8",
    name: "Глубокий деф",
    heroes: ["diggie", "lolita", "melissa", "nana", "phoveus"],
    strength: "S",
    comment:
      "Глубокий деф и контра: Дигги/Лолита гасят инициацию, Мелисса + зона Наны на хайграунде.",
    tags: ["деф", "контра", "хаунд"],
  },
  {
    id: "top-9",
    name: "Сплит-давление",
    heroes: ["arlott", "hayabusa", "harith", "brody", "mathilda"],
    strength: "A",
    comment:
      "Сплит-пуш и давление по карте: Арлотт/Харит тянут внимание, Хаябуса пикает.",
    tags: ["сплит", "карта", "пик"],
  },
  {
    id: "top-10",
    name: "Пик одиночек",
    heroes: ["franco", "gusion", "saber", "wanwan", "julian"],
    strength: "A",
    comment:
      "Пик одиночек и сноуболл: хук Франко → Сабер/Гушен, Ванван закрывает файты.",
    tags: ["пик", "сноуболл", "хук"],
  },
];

export const PRO_COMPS: ProComp[] = [
  {
    id: "comp-tf",
    name: "Доминация тимфайта",
    strategy: "teamfight",
    lineup: ["Атлас", "Ксавьер", "Теризла", "Иксия", "Линг"],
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
    lineup: ["Ангела", "Фанни", "Валир", "Чу", "Лейла"],
    early:
      "Инвады и ганки до 5 мин. Ангела на Фанни. Лейла только фармит под сейвом.",
    mid: "Ломайте башни сразу после киллов. Не давайте врагу отдышаться к 8 мин.",
    late:
      "Если ком не собрали — играйте от Лейлы и сейвов. Не форсите 1 на 5 на Фанни.",
  },
  {
    id: "comp-prot",
    name: "Протект гиперкерри",
    strategy: "protect",
    lineup: ["Дигги", "Эстес", "Ив", "Карри", "Хуфра"],
    early:
      "Чистый фарм Карри. Хуфра блокирует рывки на золото. Без лишних драков.",
    mid: "Берите объекты только если Карри на спайке. Дигги съедает инициацию.",
    late:
      "Стейк вокруг Карри. Антихил у врага ожидайте — копируйте Господство льда / Ожерелье Дюранса.",
  },
  {
    id: "comp-tf2",
    name: "Зональный контроль",
    strategy: "teamfight",
    lineup: ["Тигрил", "Ив", "Чан'э", "Чип", "Хуфра"],
    early: "Варды и приоритет мида. Чан'э пушит, Чип готовит ротации.",
    mid: "Ульта Ив на черепаху / лорда. Тигрил фейкает, пока Дигги врага не слит.",
    late: "Портал Чипа на фланг базы. Не инициируйте втёмную на хайграунде.",
  },
  {
    id: "comp-snow2",
    name: "Дайв бэклайна",
    strategy: "snowball",
    lineup: ["Чу", "Линг", "Ксавьер", "Ангела", "Теризла"],
    early: "Линг + Чу ищут мид / золото. Ксавьер пушит и ротирует.",
    mid: "Кик / дайв ключа → быстрая башня. Не затягивайте без спайка.",
    late:
      "Один пиккер всё ещё работает, но Бессмертие на ключевых — обязательно.",
  },
  {
    id: "comp-heal",
    name: "Хил-фронт",
    strategy: "protect",
    lineup: ["Эстес", "Фредринн", "Баратс", "Клод", "Руби"],
    early: "Фарм Фредринна/Баратса. Эстес не светится. Клод чистый фарм.",
    mid: "Долгие файты у объекта пока нет антихила. Руби хукает ключ.",
    late: "Если враг собрал антихил — короткие пики, не марафон в открытом поле.",
  },
];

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
