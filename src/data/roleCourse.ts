import type { ChipPosition, RoleId } from "./types";

export interface CourseCheckpoint {
  id: string;
  clock: string;
  label: string;
  /** correct MAP_ZONES id */
  correctZoneId: string;
  coachOk: string;
  coachBad: string;
  chips: ChipPosition[];
  routeHint?: string;
}

export interface BuySlot {
  slot: 1 | 2 | 3;
  itemId: string;
  itemName: string;
  why: string;
}

export interface RoleCourseDef {
  roleId: RoleId;
  title: string;
  emoji: string;
  mistakes: string[];
  examQuestions: {
    id: string;
    q: string;
    options: { id: string; label: string; correct: boolean }[];
  }[];
  buy: BuySlot[];
  checkpoints: CourseCheckpoint[];
}

export const ROLE_COURSE_BUTTONS: {
  roleId: RoleId;
  label: string;
}[] = [
  { roleId: "gold", label: "💰 Золото" },
  { roleId: "jungle", label: "🌲 Лес" },
  { roleId: "mid", label: "🔮 Мид" },
  { roleId: "roam", label: "🛡️ Роум" },
  { roleId: "exp", label: "⚔️ Опыт" },
];

export const ROLE_COURSES: Record<RoleId, RoleCourseDef> = {
  gold: {
    roleId: "gold",
    title: "Линия золота",
    emoji: "💰",
    buy: [
      {
        slot: 1,
        itemId: "swift_boots",
        itemName: "Лёгкие сапоги",
        why: "Скорость атаки / выход из ганка. Без сапог ты мясо до 5 мин.",
      },
      {
        slot: 2,
        itemId: "haas",
        itemName: "Когти Хааса",
        why: "Сустейн на линии и в ранних файтах под роумом.",
      },
      {
        slot: 3,
        itemId: "won",
        itemName: "Ветер природы",
        why: "Обязателен против дайва (Ланселот / Сэйбер / Линг).",
      },
    ],
    mistakes: [
      "Чекать куст реки в одиночку до 4 мин — донат леснику.",
      "Бить тимфайт до 2 кора без сейва роума.",
      "Третий дамаг-слот раньше Ветра природы против дайв-драфта.",
      "Стоить впереди танка на хайграунде.",
    ],
    examQuestions: [
      {
        id: "g1",
        q: "0:35 — вражеский лес пропал с мида. Что делаешь?",
        options: [
          { id: "a", label: "Пушу башню в соло", correct: false },
          { id: "b", label: "Фарм под своей T1, пинг роуму, не чекаю куст", correct: true },
          { id: "c", label: "Иду инвадить красный бафф", correct: false },
        ],
      },
      {
        id: "g2",
        q: "Против Ланселота третий слот — что приоритет?",
        options: [
          { id: "a", label: "Ещё один дамаг", correct: false },
          { id: "b", label: "Ветер природы / деф", correct: true },
          { id: "c", label: "Только крит без мобильности", correct: false },
        ],
      },
      {
        id: "g3",
        q: "Когда форсить черепаху на золоте?",
        options: [
          { id: "a", label: "Всегда в 2:00", correct: false },
          { id: "b", label: "Если есть номер + роум на стороне, иначе фарм", correct: true },
          { id: "c", label: "Никогда, только трон", correct: false },
        ],
      },
    ],
    checkpoints: [
      {
        id: "g-0",
        clock: "0:00",
        label: "Старт",
        correctZoneId: "tower_gold_t1",
        coachOk: "Стой у своей T1 золота. Жди лес/роум — не лезь в реку.",
        coachBad: "Ты уже труп. Коуч: НЕ ЧЕКАЙ РЕКУ В 0:00.",
        chips: [
          { id: "you", label: "ТЫ", team: "you", x: 55, y: 82 },
          { id: "roam", label: "Роум", team: "ally", x: 48, y: 70 },
        ],
        routeHint: "Золото T1 → безопасный фарм",
      },
      {
        id: "g-35",
        clock: "0:35",
        label: "Первая волна",
        correctZoneId: "lane_gold",
        coachOk: "Добивай волну у линии, не под вражеской башней.",
        coachBad: "Оверэкстент. Лес врага уже считает золото с твоего трупа.",
        chips: [
          { id: "you", label: "ТЫ", team: "you", x: 80, y: 60 },
          { id: "enemy", label: "Враг", team: "enemy", x: 72, y: 48 },
        ],
      },
      {
        id: "g-115",
        clock: "1:15",
        label: "Ганк-окно",
        correctZoneId: "bush_gold_tri",
        coachOk: "Трибуш — варда/отход. Не стой в открытой реке.",
        coachBad: "Открытая река в 1:15 = ганк. Коуч орёт правильно.",
        chips: [
          { id: "you", label: "ТЫ", team: "you", x: 72, y: 68 },
          { id: "jg", label: "Лес↓", team: "enemy", x: 62, y: 55 },
        ],
      },
      {
        id: "g-145",
        clock: "1:45",
        label: "Ротация к объекту",
        correctZoneId: "bush_gold_river",
        coachOk: "Куст голд-реки: смотри номер на черепаху, не беги в яму первым.",
        coachBad: "Ты первый в яме без вижена — классический фид керри.",
        chips: [
          { id: "you", label: "ТЫ", team: "you", x: 68, y: 52 },
          { id: "mid", label: "Мид", team: "ally", x: 50, y: 50 },
        ],
      },
      {
        id: "g-200",
        clock: "2:00",
        label: "Черепаха",
        correctZoneId: "turtle_pit",
        coachOk: "Черепаха только с номером. Ты бьёшь сзади, не танк.",
        coachBad: "Керри в яме первым — кошмар коуча. Назад.",
        chips: [
          { id: "you", label: "ТЫ", team: "you", x: 62, y: 48 },
          { id: "tank", label: "Танк", team: "ally", x: 58, y: 42 },
          { id: "ej", label: "Лес", team: "enemy", x: 52, y: 40 },
        ],
      },
      {
        id: "g-500",
        clock: "5:00",
        label: "Щиты башен",
        correctZoneId: "tower_gold_t1",
        coachOk: "Щиты падают — пуш только после волны и вижена.",
        coachBad: "Пуш без волны под 5:00 = смерть под ресой.",
        chips: [{ id: "you", label: "ТЫ", team: "you", x: 55, y: 82 }],
      },
      {
        id: "g-800",
        clock: "8:00+",
        label: "Лорд",
        correctZoneId: "lord_pit",
        coachOk: "Лорд: стой за фронтом, бей когда команда держит вход.",
        coachBad: "Сплит без номера на 8:00 — отдаёшь лорда и игру.",
        chips: [
          { id: "you", label: "ТЫ", team: "you", x: 38, y: 62 },
          { id: "front", label: "Фронт", team: "ally", x: 42, y: 58 },
        ],
      },
    ],
  },
  jungle: {
    roleId: "jungle",
    title: "Лес",
    emoji: "🌲",
    buy: [
      {
        slot: 1,
        itemId: "flame_retri",
        itemName: "Огненное возмездие",
        why: "Старт темпа. Без правильного возмездия объект = лотерея.",
      },
      {
        slot: 2,
        itemId: "tough_boots",
        itemName: "Крепкие сапоги",
        why: "Против контроля на ганках / черепахе.",
      },
      {
        slot: 3,
        itemId: "bfury",
        itemName: "Кровавая ярость / ядро",
        why: "Онлайн урона для пиков 3–8 мин (подстрой под героя).",
      },
    ],
    mistakes: [
      "Фарм до 2:00 без взгляда на черепаху.",
      "Инвад без варда / мида / роума.",
      "Возмездие в крипа, пока команда бьёт объект.",
      "Дайв 1 на 5 после 8 мин без преимущества.",
    ],
    examQuestions: [
      {
        id: "j1",
        q: "0:00 старт. Куда первый путь?",
        options: [
          { id: "a", label: "Сразу в реку черепахи", correct: false },
          { id: "b", label: "Бафф → темп фарма с роумом на входе", correct: true },
          { id: "c", label: "Соло инвад базы врага", correct: false },
        ],
      },
      {
        id: "j2",
        q: "1:45 до черепахи. Приоритет?",
        options: [
          { id: "a", label: "Добить крайний лагерь на другой стороне карты", correct: false },
          { id: "b", label: "Путь к яме, волна мида пушится, роум на стороне", correct: true },
          { id: "c", label: "АФК в базе", correct: false },
        ],
      },
      {
        id: "j3",
        q: "Лорд 8:00, нет номера. Что делаешь?",
        options: [
          { id: "a", label: "Бью лорда соло", correct: false },
          { id: "b", label: "Вижен / пик / давление линии — не дарю объект", correct: true },
          { id: "c", label: "Пишу в чат «гг»", correct: false },
        ],
      },
    ],
    checkpoints: [
      {
        id: "j-0",
        clock: "0:00",
        label: "Старт бафф",
        correctZoneId: "red_buff",
        coachOk: "Красный/синий по плану драфта. Роум на входе.",
        coachBad: "Старт в чужой яме без команды — фид MPL-уровня.",
        chips: [
          { id: "you", label: "ТЫ", team: "you", x: 38, y: 78 },
          { id: "roam", label: "Роум", team: "ally", x: 32, y: 70 },
        ],
      },
      {
        id: "j-35",
        clock: "0:35",
        label: "Второй лагерь",
        correctZoneId: "blue_buff",
        coachOk: "Темп: второй бафф / лагерь без потери пути к миду.",
        coachBad: "Хаотичный путь = опоздание на первую кровь.",
        chips: [{ id: "you", label: "ТЫ", team: "you", x: 28, y: 62 }],
      },
      {
        id: "j-115",
        clock: "1:15",
        label: "Ганк/пуш",
        correctZoneId: "river_mid",
        coachOk: "Река мида: смотри приоритет волны перед ганком.",
        coachBad: "Ганк без приоритета мида = две потерянные линии.",
        chips: [
          { id: "you", label: "ТЫ", team: "you", x: 50, y: 50 },
          { id: "mid", label: "Мид", team: "ally", x: 42, y: 58 },
        ],
      },
      {
        id: "j-145",
        clock: "1:45",
        label: "Сетап черепахи",
        correctZoneId: "bush_turtle_entry",
        coachOk: "Вход к черепахе с вардом. Не свети яму первым.",
        coachBad: "Яма втёмную — Возмездие врага уже ждёт.",
        chips: [
          { id: "you", label: "ТЫ", team: "you", x: 62, y: 48 },
          { id: "enemy", label: "Лес", team: "enemy", x: 58, y: 38 },
        ],
      },
      {
        id: "j-200",
        clock: "2:00",
        label: "Черепаха",
        correctZoneId: "turtle_pit",
        coachOk: "Возмездие в окно. Стил важнее «красивого» удара.",
        coachBad: "Бьёшь танком в лицо, Возмездие на КД — объект врагу.",
        chips: [
          { id: "you", label: "ТЫ", team: "you", x: 58, y: 42 },
          { id: "mid", label: "Мид", team: "ally", x: 52, y: 48 },
        ],
      },
      {
        id: "j-500",
        clock: "5:00",
        label: "Щиты / темп",
        correctZoneId: "enemy_red",
        coachOk: "После щитов — инвад/темп только с виженом.",
        coachBad: "Инвад 1 в 5:00 без мида — донат.",
        chips: [{ id: "you", label: "ТЫ", team: "you", x: 62, y: 22 }],
      },
      {
        id: "j-800",
        clock: "8:00+",
        label: "Лорд",
        correctZoneId: "lord_pit",
        coachOk: "Лорд с номером и Возмездием. Иначе пикай линии.",
        coachBad: "Соло лорд без вижена — карс страт врага.",
        chips: [
          { id: "you", label: "ТЫ", team: "you", x: 42, y: 58 },
          { id: "team", label: "5", team: "ally", x: 38, y: 52 },
        ],
      },
    ],
  },
  mid: {
    roleId: "mid",
    title: "Мид",
    emoji: "🔮",
    buy: [
      {
        slot: 1,
        itemId: "arcane_boots",
        itemName: "Магические сапоги",
        why: "Пен / скорость ротации. Волна важнее второго дамага.",
      },
      {
        slot: 2,
        itemId: "clock",
        itemName: "Часы судьбы",
        why: "Онлайн урона и ХП для ротаций к объекту.",
      },
      {
        slot: 3,
        itemId: "athena",
        itemName: "Щит Афины",
        why: "Против взрывного дайва — раньше жадного дамага.",
      },
    ],
    mistakes: [
      "Ротация вместо волны — двойной луз линий.",
      "Ульта в пустую реку до файта.",
      "Стойка под башней врага после пуша.",
      "Игнор пропавшего мида врага.",
    ],
    examQuestions: [
      {
        id: "m1",
        q: "Волна под твоей T1, черепаха через 20 сек. Что первым?",
        options: [
          { id: "a", label: "Бегу в яму, волна висит", correct: false },
          { id: "b", label: "Добиваю волну → ротация через вард", correct: true },
          { id: "c", label: "Фарм до 10 мин", correct: false },
        ],
      },
      {
        id: "m2",
        q: "Враг мид пропал до добивания своей волны. Твоё действие?",
        options: [
          { id: "a", label: "Пушу глубже без пинга", correct: false },
          { id: "b", label: "Пинг + готовность к ганку / помощь стороне", correct: true },
          { id: "c", label: "АФК", correct: false },
        ],
      },
      {
        id: "m3",
        q: "Ульта на объекте — куда?",
        options: [
          { id: "a", label: "В центр пустой ямы", correct: false },
          { id: "b", label: "На вход / окно Возмездия лесника", correct: true },
          { id: "c", label: "В своих", correct: false },
        ],
      },
    ],
    checkpoints: [
      {
        id: "m-0",
        clock: "0:00",
        label: "Мид старт",
        correctZoneId: "tower_mid_t1",
        coachOk: "К своей T1. Не чекай куст мида в 0:00.",
        coachBad: "Куст мида в 0:00 — классика первой крови против тебя.",
        chips: [{ id: "you", label: "ТЫ", team: "you", x: 42, y: 58 }],
      },
      {
        id: "m-35",
        clock: "0:35",
        label: "Волна",
        correctZoneId: "lane_mid",
        coachOk: "Приоритет волны — валюта ротации.",
        coachBad: "Скиллы мимо волны = опоздание везде.",
        chips: [{ id: "you", label: "ТЫ", team: "you", x: 50, y: 50 }],
      },
      {
        id: "m-115",
        clock: "1:15",
        label: "Вард реки",
        correctZoneId: "bush_mid_bot",
        coachOk: "Куст мид-низ / вход — информация важнее поумки.",
        coachBad: "Ротация втёмную без варда.",
        chips: [{ id: "you", label: "ТЫ", team: "you", x: 52, y: 62 }],
      },
      {
        id: "m-145",
        clock: "1:45",
        label: "Путь к черепахе",
        correctZoneId: "bush_turtle_entry",
        coachOk: "Через вард-куст, волна уже добита.",
        coachBad: "Открытая река = ганк на тебя.",
        chips: [
          { id: "you", label: "ТЫ", team: "you", x: 62, y: 48 },
          { id: "jg", label: "Лес", team: "ally", x: 58, y: 45 },
        ],
      },
      {
        id: "m-200",
        clock: "2:00",
        label: "Зона объекта",
        correctZoneId: "turtle_pit",
        coachOk: "Зона на входе, не топ-урон в яме.",
        coachBad: "Ульта в пустоту — коуч тебя уничтожит.",
        chips: [{ id: "you", label: "ТЫ", team: "you", x: 55, y: 45 }],
      },
      {
        id: "m-500",
        clock: "5:00",
        label: "Пуш после щитов",
        correctZoneId: "tower_mid_enemy_t1",
        coachOk: "Пуш вражеской T1 только с виженом и волной.",
        coachBad: "Оверпуш 5:00 без роума — фид.",
        chips: [{ id: "you", label: "ТЫ", team: "you", x: 58, y: 42 }],
      },
      {
        id: "m-800",
        clock: "8:00+",
        label: "Лорд-зона",
        correctZoneId: "lord_pit",
        coachOk: "Ульта на вход к лорду. Волна мида не висит.",
        coachBad: "Висящая волна + лорд = проигранная база.",
        chips: [
          { id: "you", label: "ТЫ", team: "you", x: 42, y: 58 },
          { id: "wave", label: "Волна", team: "ally", x: 50, y: 50 },
        ],
      },
    ],
  },
  roam: {
    roleId: "roam",
    title: "Роум",
    emoji: "🛡️",
    buy: [
      {
        slot: 1,
        itemId: "courage_mask",
        itemName: "Маска / роум-старт",
        why: "Роум-предмет сразу. Без него ты не роум, а пятый керри без золота.",
      },
      {
        slot: 2,
        itemId: "tough_boots",
        itemName: "Крепкие сапоги",
        why: "Контроль и ротации. Скорость важнее урона.",
      },
      {
        slot: 3,
        itemId: "dominance",
        itemName: "Господство льда",
        why: "Антихил + срез скорости атаки против хил/AS компактов.",
      },
    ],
    mistakes: [
      "Вард «для галочки» в центре реки.",
      "Ульта первой без номера.",
      "Вечный лагерь на одной линии.",
      "Смерть в бэклайне врага ради «статы».",
    ],
    examQuestions: [
      {
        id: "r1",
        q: "Первый вард — куда?",
        options: [
          { id: "a", label: "Центр реки на откуп", correct: false },
          { id: "b", label: "Вход к стартовому баффу лесника", correct: true },
          { id: "c", label: "База врага", correct: false },
        ],
      },
      {
        id: "r2",
        q: "Сейв-кнопка когда?",
        options: [
          { id: "a", label: "Сразу в начале файта «на всякий»", correct: false },
          { id: "b", label: "На фокусе керри / после вложения врага", correct: true },
          { id: "c", label: "На крипов", correct: false },
        ],
      },
      {
        id: "r3",
        q: "После 4 мин приоритет стороны?",
        options: [
          { id: "a", label: "Только золото вечно", correct: false },
          { id: "b", label: "Сторона черепахи / лорда + помощь экспу разово", correct: true },
          { id: "c", label: "АФК мид", correct: false },
        ],
      },
    ],
    checkpoints: [
      {
        id: "r-0",
        clock: "0:00",
        label: "Вард баффа",
        correctZoneId: "red_buff",
        coachOk: "Вход к баффу леса. Ты темп, не турист.",
        coachBad: "Роум в соло-золоте в 0:00 — лес без варда.",
        chips: [
          { id: "you", label: "ТЫ", team: "you", x: 38, y: 78 },
          { id: "jg", label: "Лес", team: "ally", x: 34, y: 74 },
        ],
      },
      {
        id: "r-35",
        clock: "0:35",
        label: "Река/мид",
        correctZoneId: "bush_mid_bot",
        coachOk: "Информация на мид-реке перед ганком.",
        coachBad: "Без варда лезешь — слепой роум.",
        chips: [{ id: "you", label: "ТЫ", team: "you", x: 52, y: 62 }],
      },
      {
        id: "r-115",
        clock: "1:15",
        label: "Ганк золота",
        correctZoneId: "bush_gold_tri",
        coachOk: "Трибуш золота — ганк с номером, не ради килла.",
        coachBad: "Светишься в линии — ганк сорван.",
        chips: [
          { id: "you", label: "ТЫ", team: "you", x: 72, y: 68 },
          { id: "gold", label: "Голд", team: "ally", x: 78, y: 62 },
        ],
      },
      {
        id: "r-145",
        clock: "1:45",
        label: "Сетап черепахи",
        correctZoneId: "bush_turtle_entry",
        coachOk: "Вард входа. Бейть кнопки врага.",
        coachBad: "Энгэйдж втёмную без леса.",
        chips: [{ id: "you", label: "ТЫ", team: "you", x: 62, y: 48 }],
      },
      {
        id: "r-200",
        clock: "2:00",
        label: "Черепаха",
        correctZoneId: "turtle_pit",
        coachOk: "Сейв/энгэйдж по номеру. Керри не первый.",
        coachBad: "Ульта в 1 в яме — провал.",
        chips: [
          { id: "you", label: "ТЫ", team: "you", x: 58, y: 42 },
          { id: "carry", label: "Керри", team: "ally", x: 65, y: 50 },
        ],
      },
      {
        id: "r-500",
        clock: "5:00",
        label: "Щиты / ротация",
        correctZoneId: "river_mid",
        coachOk: "Контроль реки после щитов. Не залипай на одной линии.",
        coachBad: "Вечный кэмп золота = проигранная карта.",
        chips: [{ id: "you", label: "ТЫ", team: "you", x: 50, y: 50 }],
      },
      {
        id: "r-800",
        clock: "8:00+",
        label: "Лорд",
        correctZoneId: "bush_lord_entry",
        coachOk: "Вард входа к лорду + сейв керри.",
        coachBad: "Инициация с хайграунда втёмную.",
        chips: [
          { id: "you", label: "ТЫ", team: "you", x: 38, y: 52 },
          { id: "carry", label: "Керри", team: "ally", x: 35, y: 60 },
        ],
      },
    ],
  },
  exp: {
    roleId: "exp",
    title: "Линия опыта",
    emoji: "⚔️",
    buy: [
      {
        slot: 1,
        itemId: "warrior_boots",
        itemName: "Сапоги воина",
        why: "Физ. деф на линии. Против магов — другие сапоги.",
      },
      {
        slot: 2,
        itemId: "antique",
        itemName: "Древняя кираса",
        why: "Против AS / %ХП на эксп и в файтах.",
      },
      {
        slot: 3,
        itemId: "oracle",
        itemName: "Оракул",
        why: "Хил/щит онлайн для долгих файтов (под героя).",
      },
    ],
    mistakes: [
      "Игнор ТП на черепаху / лорда.",
      "Оверпуш без варда трибуша.",
      "1 на 1 в Карри/%ХП в долгую.",
      "Ульта в одного уходящего.",
    ],
    examQuestions: [
      {
        id: "e1",
        q: "Черепаха 2:00, ты на эксп под вражеской T1. Что?",
        options: [
          { id: "a", label: "Добиваю башню любой ценой", correct: false },
          { id: "b", label: "ТП/ротация если номер есть, иначе безопасный отход", correct: true },
          { id: "c", label: "Пишу лесу «сам»", correct: false },
        ],
      },
      {
        id: "e2",
        q: "Против Карри на эксп?",
        options: [
          { id: "a", label: "Долгий файт в лицо", correct: false },
          { id: "b", label: "Короткие трейды, фланг, не кормить %ХП", correct: true },
          { id: "c", label: "Игнор и АФК", correct: false },
        ],
      },
      {
        id: "e3",
        q: "Ульта Теризлы / стек-героя когда?",
        options: [
          { id: "a", label: "В одного уходящего всегда", correct: false },
          { id: "b", label: "В стек / после сета роума", correct: true },
          { id: "c", label: "На крипов", correct: false },
        ],
      },
    ],
    checkpoints: [
      {
        id: "e-0",
        clock: "0:00",
        label: "Эксп старт",
        correctZoneId: "tower_exp_t1",
        coachOk: "К своей T1 опыта. Трибуш не чекай соло.",
        coachBad: "Чек трибуша 0:00 — донат.",
        chips: [{ id: "you", label: "ТЫ", team: "you", x: 18, y: 55 }],
      },
      {
        id: "e-35",
        clock: "0:35",
        label: "Волна экспа",
        correctZoneId: "lane_exp",
        coachOk: "Давление волны без оверпуша.",
        coachBad: "Под башней врага без вижена.",
        chips: [{ id: "you", label: "ТЫ", team: "you", x: 20, y: 40 }],
      },
      {
        id: "e-115",
        clock: "1:15",
        label: "Трибуш",
        correctZoneId: "bush_exp_tri",
        coachOk: "Вижен трибуша перед пушем.",
        coachBad: "Пуш вслепую — ганк леса.",
        chips: [
          { id: "you", label: "ТЫ", team: "you", x: 28, y: 32 },
          { id: "jg", label: "Лес?", team: "enemy", x: 35, y: 40 },
        ],
      },
      {
        id: "e-145",
        clock: "1:45",
        label: "Готовность ТП",
        correctZoneId: "bush_exp_river",
        coachOk: "Куст эксп-реки: решение ТП на черепаху.",
        coachBad: "Глубокий пуш без ТП — объект потерян.",
        chips: [{ id: "you", label: "ТЫ", team: "you", x: 32, y: 48 }],
      },
      {
        id: "e-200",
        clock: "2:00",
        label: "Черепаха/давление",
        correctZoneId: "turtle_pit",
        coachOk: "Если ТПнул — бей с фланга, не корми.",
        coachBad: "Остался пушить башню пока сдали черепаху без причины.",
        chips: [{ id: "you", label: "ТЫ", team: "you", x: 58, y: 42 }],
      },
      {
        id: "e-500",
        clock: "5:00",
        label: "Щиты экспа",
        correctZoneId: "tower_exp_enemy_t1",
        coachOk: "Пуш T1 после щитов с вардом.",
        coachBad: "Соло под ресой 5:00.",
        chips: [{ id: "you", label: "ТЫ", team: "you", x: 82, y: 45 }],
      },
      {
        id: "e-800",
        clock: "8:00+",
        label: "Лорд фланг",
        correctZoneId: "lord_pit",
        coachOk: "Фланг лорда / ТП вовремя.",
        coachBad: "Сплит без номера на 8+ — трон горит.",
        chips: [
          { id: "you", label: "ТЫ", team: "you", x: 42, y: 58 },
          { id: "team", label: "Команда", team: "ally", x: 48, y: 55 },
        ],
      },
    ],
  },
};
