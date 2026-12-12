/**
 * Part 2: defense + boots + roam/jungle → merges with part1 → data/items.json
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const part1 = JSON.parse(
  fs.readFileSync(path.join(ROOT, "tmp_assets", "_items_part1.json"), "utf8"),
);

const items = [];
function add(item) {
  items.push(item);
}

// ═══════════════════════════════════════════
// 🛡️ ЗАЩИТА
// ═══════════════════════════════════════════
add({
  id: "athena",
  name: "Щит Афины",
  enName: "Athena's Shield",
  category: "defense",
  cost: 2150,
  hp: 675,
  physDef: 0,
  magDef: 62,
  critRed: 0,
  antiheal: 0,
  statsText: "+ХП · маг. защита · щит от маг. урона",
  tags: ["защита", "маг", "щит", "burst"],
  why: "Щит съедает взрывной маг. урон (готовый пакет за тик). Идеально против одномоментного убийства.",
  when: "2–3 слот, если враг Ксавьер / Эудора-стиль — взрывной маг.",
  againstHeroIds: ["xavier", "valir", "yve"],
  againstNote: "Мастхэв vs Ксавьер, Валир, Ив в берст-пакете.",
  whyNotAlt:
    "Против Чан'э / Иксии (периодический урон) щит тает зря — бери Сияющую броню.",
});

add({
  id: "radiant",
  name: "Сияющая броня",
  enName: "Radiant Armor",
  category: "defense",
  cost: 2000,
  hp: 950,
  physDef: 0,
  magDef: 52,
  critRed: 0,
  antiheal: 0,
  statsText: "+ХП · маг. защита · реген vs постоянный маг. урон",
  tags: ["защита", "маг", "dot", "реген"],
  why: "Реген и маг. защита против постоянного магического урона.",
  when: "Ранний деф против периодического маг. урона и постоянного давления.",
  againstHeroIds: ["change", "ixia", "yve"],
  againstNote: "Мастхэв vs Чан'э, давление Иксии, зона Ив.",
  whyNotAlt:
    "Против чистого взрывного пакета Щит Афины съест урон лучше.",
});

add({
  id: "antique",
  name: "Древняя кираса",
  enName: "Antique Cuirass",
  category: "defense",
  cost: 2170,
  hp: 920,
  physDef: 54,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+ХП · физ. защита · режет скорость атаки врага",
  tags: ["защита", "физ", "as", "скорость атаки"],
  why: "Режет скорость атаки и физ. урон — контрит керри на AS и %ХП.",
  when: "Против Клода / Ваньвань / Карри после первого кора угрозы.",
  againstHeroIds: ["karrie", "layla", "ixia"],
  againstNote: "Сильна vs Карри, Лейла, Иксия на автоатаках.",
  whyNotAlt:
    "Против крит-ваншота без AS лучше Сумеречная / Ветер природы на керри.",
});

add({
  id: "twilight",
  name: "Сумеречная броня",
  enName: "Twilight Armor",
  category: "defense",
  cost: 2100,
  hp: 800,
  physDef: 50,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+ХП · физ. защита · кэп урона за удар",
  tags: ["защита", "физ", "oneshot", "криты", "кэп"],
  why: "Кэп урона за удар — спасает от критов и пакетов убийцы.",
  when: "Когда тебя убивают за 1–2 удара, не за 10.",
  againstHeroIds: ["layla", "ling", "fanny", "chou"],
  againstNote: "Vs Лейла в крит, Линг, Фанни, Чу — переживи первый удар.",
  whyNotAlt:
    "Против долгого физ. ДПС лучше Древняя кираса / Шипованная броня.",
});

add({
  id: "blade_armor",
  name: "Шипованная броня",
  enName: "Blade Armor",
  category: "defense",
  cost: 1900,
  hp: 0,
  physDef: 90,
  magDef: 0,
  critRed: 20,
  antiheal: 0,
  statsText: "+физ. защита · снижение крита · отражение",
  tags: ["защита", "криты", "reflect", "физ"],
  why: "Снижение крита + отражение. Сборки в крит бьют сами себя.",
  when: "Против Лейлы / Москова / Мелиссы на сборке в крит.",
  againstHeroIds: ["layla", "ixia"],
  againstNote: "Прямой контр крит-Лейлы и похожих.",
  whyNotAlt:
    "Мало ХП — на танках часто лучше Сумеречная + слот на здоровье.",
});

add({
  id: "dominance",
  name: "Господство льда",
  enName: "Dominance Ice",
  category: "defense",
  cost: 2010,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 55,
  statsText: "Антихил · режет AS и щиты · защита",
  tags: ["защита", "антихил", "хил", "as", "щит", "физ"],
  why: "Антихил + режет скорость атаки и щиты. Универсал против хила и физ. урона.",
  when: "Танки / файты против хила и керри на скорости атаки.",
  againstHeroIds: ["estes", "angela", "karrie", "chip"],
  againstNote: "Мастхэв vs Эстес, Ангела; режет Карри и щиты Чипа.",
  whyNotAlt:
    "На чистом маге чаще удобнее Ожерелье Дюранса по слотам.",
});

add({
  id: "oracle",
  name: "Оракул",
  enName: "Oracle",
  category: "defense",
  cost: 2150,
  hp: 850,
  physDef: 0,
  magDef: 42,
  critRed: 0,
  antiheal: 0,
  statsText: "+ХП · маг. защита · усиливает щиты и реген",
  tags: ["защита", "щит", "хил", "hybrid", "маг"],
  why: "Усиливает щиты и реген — силён на героях со щитами и против смешанного урона.",
  when: "Если твой кит на щитах (Чип, Гатоткача и т.п.).",
  againstHeroIds: ["chip", "angela", "xavier"],
  againstNote: "Синергия с Чипом / Ангелой; держит смешанный урон Ксавьера.",
  whyNotAlt:
    "Не заменяет антихил. Против Эстеса всё равно нужны Ожерелье / Господство.",
});

add({
  id: "immortality",
  name: "Бессмертие",
  enName: "Immortality",
  category: "defense",
  cost: 2120,
  hp: 800,
  physDef: 40,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+ХП · физ. защита · возрождение",
  tags: ["защита", "revive", "сейв", "лейт"],
  why: "Второй шанс в позднем тимфайте. Меняет номер после фокуса.",
  when: "5–6 слот, когда один фокус решает трон.",
  againstHeroIds: ["ling", "fanny", "chou", "xavier"],
  againstNote: "Ответ на фокус Линга / Фанни / Чу / пакета Ксавьера.",
  whyNotAlt:
    "Рано Бессмертие вместо антихила / дефа = умираешь дважды бесполезно.",
});

add({
  id: "queen_wings",
  name: "Крылья королевы",
  enName: "Queen's Wings",
  category: "defense",
  cost: 2250,
  hp: 900,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+ХП · вамп / дрен на низком ХП",
  tags: ["защита", "вамп", "хил", "сустейн", "fighter"],
  why: "Дрен на низком ХП — линия опыта / файтер выживает в продлённом трейде.",
  when: "Против физ. сустейна и длинных файтов на линии.",
  againstHeroIds: ["chou", "terizla", "karrie"],
  againstNote: "Дуэли vs Чу, Теризла; сустейн под давлением Карри.",
  whyNotAlt:
    "Против чистого взрывного маг. урона лучше Щит Афины / Сияющая броня.",
});

add({
  id: "bruteforce",
  name: "Кираса грубой силы",
  enName: "Brute Force Breastplate",
  category: "defense",
  cost: 1870,
  hp: 550,
  physDef: 45,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+ХП · физ. защита · стеки дефа и скорости в бою",
  tags: ["защита", "физ", "стек", "мобильность", "роум"],
  why: "Стеки дефа + мобильность для входа. Хорош инициирующим.",
  when: "Ранний слот на роуме / линии опыта против физ. урона.",
  againstHeroIds: ["layla", "karrie", "ixia"],
  againstNote: "Вход под автоатаки Лейлы / Карри / Иксии.",
  whyNotAlt:
    "Не держит крит-пакет — добавь Сумеречную / Шипованную позже.",
});

add({
  id: "cursed_helm",
  name: "Проклятый шлем",
  enName: "Cursed Helmet",
  category: "defense",
  cost: 1950,
  hp: 1000,
  physDef: 0,
  magDef: 25,
  critRed: 0,
  antiheal: 0,
  statsText: "+ХП · маг. защита · АоЕ урон вокруг",
  tags: ["защита", "аое", "хп", "танк", "маг"],
  why: "ХП + пассивный урон вокруг — танк в стеке тимфайта.",
  when: "На танках, которые стоят в центре файта (Атлас / Тигрил).",
  againstHeroIds: ["atlas", "tigreal", "ixia"],
  againstNote: "Синергия с энгэйджем Атласа / Тигрила; жжёт стек у Иксии.",
  whyNotAlt:
    "Мало целевого сейва. Замена vs берст: Афина / Бессмертие.",
});

add({
  id: "guardian_helm",
  name: "Шлем стража",
  enName: "Guardian Helmet",
  category: "defense",
  cost: 2200,
  hp: 1550,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+огромное ХП · реген вне боя",
  tags: ["защита", "хп", "реген", "танк"],
  why: "Максимум сырого ХП и реген между файтами — поздний танк-слот.",
  when: "5–6 слот на фулл-танке, когда деф уже есть.",
  againstHeroIds: ["karrie", "change"],
  againstNote: "Памятка: Карри и Чан'э специально пилят такое ХП — нужен ещё контр-план.",
  whyNotAlt:
    "Против %ХП (Карри) сырое ХП без дефа тает. Замена: Древняя + антихил / деф.",
});

add({
  id: "thunder_belt",
  name: "Громовой пояс",
  enName: "Thunder Belt",
  category: "defense",
  cost: 1820,
  hp: 800,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+ХП · мана · доп. урон и замедление после скилла",
  tags: ["защита", "хп", "замедление", "танк", "кулдаун"],
  why: "ХП + замедление с пассива — контроль от танка без урона-слота.",
  when: "Ранний–мид слот на роум-танках с короткими скиллами.",
  againstHeroIds: ["layla", "karrie", "ixia"],
  againstNote: "Помогает догонять и резать кайт керри.",
  whyNotAlt:
    "В лейте часто продают в Иммо / Афину. Замена: Кираса грубой силы.",
});

add({
  id: "dreadnaught",
  name: "Броня неустрашимости",
  enName: "Dreadnaught Armor",
  category: "defense",
  cost: 1730,
  hp: 0,
  physDef: 60,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+физ. защита · снижение входящего физ. урона рядом",
  tags: ["защита", "физ", "аура", "early"],
  why: "Дешёвый физ. деф с аурой — ранний ответ маркеману.",
  when: "1–2 слот на роуме против золота врага.",
  againstHeroIds: ["layla", "karrie", "ixia"],
  againstNote: "Ранний деф vs Лейла / Карри / Иксия.",
  whyNotAlt:
    "Позже апгрейдят в Древнюю / Сумеречную. Замена: Кираса грубой силы.",
});

add({
  id: "black_ice",
  name: "Щит чёрного льда",
  enName: "Black Ice Shield",
  category: "defense",
  cost: 2100,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "Защита · контроль / замедление вокруг",
  tags: ["защита", "контроль", "замедление", "роум"],
  why: "Контроль от защитного слота — усиление энгэйджа роума.",
  when: "Когда команде не хватает замедлений в стеке.",
  againstHeroIds: ["fanny", "ling", "karrie"],
  againstNote: "Помогает ловить мобильных и резать кайт.",
  whyNotAlt:
    "Не заменяет целевой деф vs берст. Замена: Афина / Господство.",
});

// ═══════════════════════════════════════════
// 👢 САПОГИ
// ═══════════════════════════════════════════
add({
  id: "tough_boots",
  name: "Крепкие сапоги",
  enName: "Tough Boots",
  category: "boots",
  cost: 700,
  hp: 0,
  physDef: 0,
  magDef: 22,
  critRed: 0,
  antiheal: 0,
  statsText: "+движение · маг. защита · снижение контроля",
  tags: ["сапоги", "маг", "контроль", "tenacity", "роум"],
  why: "Тенасити + маг. деф — базовые сапоги vs контроль и магов.",
  when: "Первый слот почти всегда, если враг с станами / магией.",
  againstHeroIds: ["atlas", "tigreal", "valir", "xavier"],
  againstNote: "Vs Атлас, Тигрил, Валир, Ксавьер — меньше контроля и маг. давления.",
  whyNotAlt:
    "Против чистого физ. без контроля — Сапоги воина. Замена: Сапоги воина / Стремительные.",
});

add({
  id: "warrior_boots",
  name: "Сапоги воина",
  enName: "Warrior Boots",
  category: "boots",
  cost: 700,
  hp: 0,
  physDef: 22,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+движение · физ. защита",
  tags: ["сапоги", "физ", "деф", "танк"],
  why: "Ранний физ. деф в слоте обуви — против маркемана и файтера.",
  when: "1 слот на роуме / линии опыта vs физ. линия.",
  againstHeroIds: ["layla", "karrie", "chou", "terizla"],
  againstNote: "Vs Лейла, Карри, Чу, Теризла.",
  whyNotAlt:
    "Против магов и тяжёлого CC — Крепкие. Замена: Крепкие сапоги.",
});

add({
  id: "rapid_boots",
  name: "Стремительные сапоги",
  enName: "Rapid Boots",
  category: "boots",
  cost: 700,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+высокое движение (больше обычных сапог)",
  tags: ["сапоги", "скорость", "ротация", "макро"],
  why: "Максимум скорости для ротаций и роума без статов боя.",
  when: "Макро-роум (Чип-стиль), когда важнее успеть на карту.",
  againstHeroIds: ["chip", "ling"],
  againstNote: "Темп карты как у Чипа; догон темпа Линга по ротациям.",
  whyNotAlt:
    "В лейте часто продают в деф-сапоги / слот. Замена: Крепкие / Воина.",
});

add({
  id: "demon_boots",
  name: "Демонические сапоги",
  enName: "Demon Boots",
  category: "boots",
  cost: 700,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+движение · реген маны",
  tags: ["сапоги", "мана", "реген", "маг"],
  why: "Реген маны в обуви — для голодных магов на линии.",
  when: "1 слот, если маны не хватает на вейв до первого кора.",
  againstHeroIds: ["xavier", "yve", "change"],
  againstNote: "Комфорт маны Ксавьера / Ив / Чан'э.",
  whyNotAlt:
    "Есть Талисман / пассив маны — можно Магические / Тайные. Замена: Магические сапоги.",
});

add({
  id: "magic_boots",
  name: "Магические сапоги",
  enName: "Magic Boots",
  category: "boots",
  cost: 700,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+движение · снижение кулдаунов",
  tags: ["сапоги", "кулдаун", "маг", "cdr"],
  why: "КД в слоте обуви — ускоряет скиллы мида и роума.",
  when: "Стандарт почти для всех магов и многих саппортов.",
  againstHeroIds: ["valir", "xavier", "angela"],
  againstNote: "База темпа скиллов Валира / Ксавьера / Ангелы.",
  whyNotAlt:
    "Нужен тенасити — Крепкие важнее КД. Замена: Крепкие сапоги.",
});

add({
  id: "arcane_boots",
  name: "Тайные сапоги",
  enName: "Arcane Boots",
  category: "boots",
  cost: 700,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+движение · маг. проникновение",
  tags: ["сапоги", "пробитие", "маг", "пенетрация"],
  why: "Раннее маг. пробитие в обуви — темп урона мида.",
  when: "Когда враг уже в лёгком маг. дефе, а Глефа поздно.",
  againstHeroIds: ["tigreal", "atlas", "chip"],
  againstNote: "Чуть раньше пробивает танков с маг. дефом.",
  whyNotAlt:
    "Без дефа у врага — Магические сильнее по темпу КД. Замена: Магические / Посох гения.",
});

add({
  id: "swift_boots",
  name: "Сапоги стремительности",
  enName: "Swift Boots",
  category: "boots",
  cost: 700,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+движение · скорость атаки",
  tags: ["сапоги", "скорость атаки", "as", "керри"],
  why: "AS в обуви — стандарт маркемана и некоторых файтеров.",
  when: "1 слот на золоте / AS-сборке.",
  againstHeroIds: ["karrie", "layla", "ixia"],
  againstNote: "База темпа Карри / Лейлы / Иксии.",
  whyNotAlt:
    "Под тяжёлый CC лучше Крепкие, даже на керри. Замена: Крепкие сапоги.",
});

// ═══════════════════════════════════════════
// 🌿 РОУМ И ЛЕС
// ═══════════════════════════════════════════
add({
  id: "favor",
  name: "Благосклонность",
  enName: "Favor",
  category: "roam_jungle",
  cost: 0,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "Роум-благословение: золото с ассистов / щит союзнику",
  tags: ["роум", "золото", "щит", "blessing", "favor", "благосклонность"],
  why: "Экономика роума через ассисты и поддержка щитом — классика сейв-роума.",
  when: "Если ты не главный дамагер и часто рядом с керри (Эстес / Ангела / Дигги).",
  againstHeroIds: ["estes", "angela", "diggie", "chip"],
  againstNote: "Типичный выбор Эстеса, Ангелы, Дигги, Чипа.",
  whyNotAlt:
    "На энгэйдж-танке часто лучше Смертельный удар. Замена: Скрытие / Воодушевление.",
});

add({
  id: "conceal",
  name: "Скрытие",
  enName: "Conceal",
  category: "roam_jungle",
  cost: 0,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "Роум-благословение: невидимость группы для ганга",
  tags: ["роум", "невидимость", "ганг", "blessing", "conceal", "скрытие"],
  why: "Невидимый заход пачкой — ломает вижен и даёт бесплатный ганг.",
  when: "Снежный ком 3–8 мин, когда команда играет от гангов.",
  againstHeroIds: ["chou", "ling", "fanny", "atlas"],
  againstNote: "Синергия с Чу / Лингом / Фанни / Атласом на заходе.",
  whyNotAlt:
    "В лейте вижен и варды режут ценность. Замена: Благосклонность / Смертельный удар.",
});

add({
  id: "dire_hit",
  name: "Смертельный удар",
  enName: "Dire Hit",
  category: "roam_jungle",
  cost: 0,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "Роум-благословение: доп. урон по героям / бурст",
  tags: ["роум", "урон", "burst", "blessing", "dire", "смертельный"],
  why: "Добавляет урон роума — для энгэйдж-танков и кик-роума.",
  when: "Ты заходишь первый и должен добить / угрожать ХП (Атлас, Чу, Хуфра).",
  againstHeroIds: ["atlas", "chou", "khufra", "tigreal"],
  againstNote: "Выбор Атласа, Чу, Хуфры, Тигрила в агрессивном роуме.",
  whyNotAlt:
    "На чистом сейве слабее Благосклонности. Замена: Благосклонность.",
});

add({
  id: "encourage",
  name: "Воодушевление",
  enName: "Encourage",
  category: "roam_jungle",
  cost: 0,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "Роум-благословение: аура урона / скорости атаки союзникам",
  tags: ["роум", "аура", "as", "blessing", "encourage", "воодушевление"],
  why: "Аура усиливает союзный урон рядом — тимфайт-роум.",
  when: "Стек-композиции 5 на 5, где ты стоишь в центре файта.",
  againstHeroIds: ["atlas", "tigreal", "ixia"],
  againstNote: "Синергия со стеком Атласа / Тигрила и ультой Иксии.",
  whyNotAlt:
    "В сплит/ганг мете слабее Скрытия. Замена: Скрытие / Смертельный удар.",
});

add({
  id: "ice_retri",
  name: "Ледяное возмездие",
  enName: "Ice Retribution",
  category: "roam_jungle",
  cost: 0,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "Лес: возмездие · замедление цели",
  tags: ["лес", "jungle", "замедление", "retribution", "возмездие", "лёд"],
  why: "Замедление с возмездия — контроль ганга и стил объекта.",
  when: "На ассасинах / ганг-лесе, когда нужно догнать или удержать.",
  againstHeroIds: ["ling", "fanny"],
  againstNote: "Классика мобильного леса: Линг, Фанни и аналоги.",
  whyNotAlt:
    "Против толстых танков на объектах чаще Кровавое. Замена: Кровавое / Огненное.",
});

add({
  id: "blood_retri",
  name: "Кровавое возмездие",
  enName: "Blood Retribution",
  category: "roam_jungle",
  cost: 0,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "Лес: возмездие · урон растёт vs высокое ХП (Behemoth)",
  tags: [
    "лес",
    "jungle",
    "танки",
    "retribution",
    "возмездие",
    "behemoth",
    "кровь",
  ],
  why: "Сильнее бьёт по высоким ХП — стил черепахи/лорда и дуэль с танками.",
  when: "Объектная мета и вражеский толстый лес / эксп.",
  againstHeroIds: ["terizla", "tigreal", "atlas"],
  againstNote: "Vs Теризла, Тигрил, Атлас на объектах.",
  whyNotAlt:
    "Для чистого ганка бэклайна лучше Ледяное. Замена: Ледяное возмездие.",
});

add({
  id: "flame_retri",
  name: "Огненное возмездие",
  enName: "Flame Retribution",
  category: "roam_jungle",
  cost: 0,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "Лес: возмездие · доп. бурст / выжигание",
  tags: ["лес", "jungle", "burst", "retribution", "возмездие", "огонь"],
  why: "Дополнительный бурст с возмездия — добивание в ганге и инвейде.",
  when: "Снежный ком и частые драки 1–2 мин окна.",
  againstHeroIds: ["fanny", "ling", "chou"],
  againstNote: "Темп Фанни / Линга; добивание после кика Чу.",
  whyNotAlt:
    "На чистом стиле объектов чаще Кровавое. Замена: Кровавое / Ледяное.",
});

add({
  id: "courage_mask",
  name: "Маска мужества",
  enName: "Courage Mask",
  category: "roam_jungle",
  cost: 0,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "Роум-маска (ветка): переход к благословениям",
  tags: ["роум", "маска", "early", "blessing"],
  why: "Стартовая маска роума — путь к Благосклонности / Скрытию / Удару / Воодушевлению.",
  when: "Всегда на роли роума с первых минут, пока не выбрано благословение.",
  againstHeroIds: ["diggie", "estes", "atlas"],
  againstNote: "База любого роума в академии: Дигги, Эстес, Атлас…",
  whyNotAlt:
    "Лес берёт нож охотника, не маску. Замена: нож / возмездие.",
});

const all = [...part1, ...items];
const payload = {
  updatedAt: new Date().toISOString().slice(0, 10),
  notes:
    "Энциклопедия предметов MLBB (RU). Обновляйте иконки: npm run fetch-assets. Патч-мердж: npm run fetch-patch.",
  items: all,
};

fs.mkdirSync(path.join(ROOT, "data"), { recursive: true });
fs.writeFileSync(OUT_PATH(), JSON.stringify(payload, null, 2), "utf8");

function OUT_PATH() {
  return path.join(ROOT, "data", "items.json");
}

const counts = {};
for (const i of all) {
  counts[i.category] = (counts[i.category] || 0) + 1;
}
console.log("Wrote", OUT_PATH());
console.log("Total", all.length, counts);
