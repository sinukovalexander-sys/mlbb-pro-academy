/**
 * Generates data/items.json — full MLBB RU encyclopedia (tier-3 + boots + blessings).
 * Run: node scripts/generate-items-db.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, "..", "data", "items.json");

/** @type {import('../src/data/types').ItemDef[]} */
const items = [];

function add(item) {
  items.push(item);
}

// ═══════════════════════════════════════════
// ⚔️ АТАКА
// ═══════════════════════════════════════════
add({
  id: "bod",
  name: "Клинок отчаяния",
  enName: "Blade of Despair",
  category: "attack",
  cost: 3010,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+170 физ. атака · бонус урона по низкому ХП",
  tags: ["атака", "физ", "burst", "дамаг", "керри", "финальный", "пробитие"],
  why: "Главный слот чистого физ. урона. Режет танка и керри, когда у цели мало ХП — добивает тимфайты.",
  when: "Обычно 3–4 слот на маркемане / ассасине после кора скорости или крита. Бери раньше, если враг уже в дефе.",
  againstHeroIds: ["tigreal", "terizla", "chip", "atlas"],
  againstNote:
    "Против жирных танков и сейвов: Атлас, Тигрил, Теризла, Чип — чтобы добивать после фокуса.",
  whyNotAlt:
    "Не бери первым слотом на слабой линии — дорого и без сустейна. Замена раньше: Удар охотника / Бесконечная битва.",
});

add({
  id: "malefic_roar",
  name: "Зловещий рёв",
  enName: "Malefic Roar",
  category: "attack",
  cost: 2040,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+60 физ. атака · высокое бронепробитие",
  tags: ["атака", "физ", "пробитие", "танки", "пенетрация", "броня"],
  why: "Пробивает броню. Обязателен, когда фронт врага в кирасах и ХП.",
  when: "2–3 слот против 2+ танков / Кирасы грубой силы / Древней кирасы у врага.",
  againstHeroIds: ["tigreal", "atlas", "khufra", "terizla"],
  againstNote: "Мастхэв vs Атлас, Тигрил, Хуфра, Теризла и любой стек физ. дефа.",
  whyNotAlt:
    "Против стеклянных магов без брони — лишний слот. Замена: Клинок отчаяния / Удар охотника.",
});

add({
  id: "golden_staff",
  name: "Золотой посох",
  enName: "Golden Staff",
  category: "attack",
  cost: 2150,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+атака · скорость атаки · пассив вместо крита",
  tags: ["атака", "скорость атаки", "as", "криты", "онхит"],
  why: "Превращает криты в стабильный урон на скорости атаки. База сборок «он-хит» керри.",
  when: "После Меча охотника на демонов / Косы — ядро AS-керри (Карри и аналоги).",
  againstHeroIds: ["tigreal", "terizla", "estes"],
  againstNote: "Силён против танков с высоким ХП, которых пилят скоростью атаки.",
  whyNotAlt:
    "Не мешай с Яростью берсерка — крит-сборка другая ветка. Замена: Ярость + Алый фантом.",
});

add({
  id: "corrosion",
  name: "Коррозийная коса",
  enName: "Corrosion Scythe",
  category: "attack",
  cost: 2050,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+атака · скорость атаки · замедление на ударе",
  tags: ["атака", "скорость атаки", "замедление", "as", "кайт"],
  why: "Разгон скорости атаки + замедление — контроль через автоатаки.",
  when: "Ранний–мид слот на AS-керри, когда нужно держать дистанцию.",
  againstHeroIds: ["fanny", "ling", "chou"],
  againstNote: "Помогает кайтить мобильных: Фанни, Линг, Чу на входе.",
  whyNotAlt:
    "В чистой крит-сборке слабее Алого фантома. Замена: Удар охотника / Алый фантом.",
});

add({
  id: "dhs",
  name: "Меч охотника на демонов",
  enName: "Demon Hunter Sword",
  category: "attack",
  cost: 2010,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+атака · скорость атаки · урон % от текущего ХП",
  tags: ["атака", "процент хп", "танки", "as", "карри"],
  why: "Пилит текущее ХП — король против толстых танков.",
  when: "2–3 слот на %ХП-керри (Карри и аналоги).",
  againstHeroIds: ["tigreal", "atlas", "terizla", "chip"],
  againstNote: "Обязателен vs танк-фронт: Тигрил, Атлас, Теризла, Чип.",
  whyNotAlt:
    "Против стеклянных убийц без ХП — бери крит / Клинок отчаяния. Замена: Зловещий рёв.",
});

add({
  id: "endless",
  name: "Бесконечная битва",
  enName: "Endless Battle",
  category: "attack",
  cost: 2470,
  hp: 250,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+атака · вамп · кулдаун · истинный урон после скилла",
  tags: ["атака", "вамп", "хил", "кулдаун", "fighter", "true"],
  why: "Универсал файтера: вамп, КД и пассив истинного урона после скилла.",
  when: "2–3 слот на линии опыта / гибрид-ассасине.",
  againstHeroIds: ["layla", "ixia", "change"],
  againstNote: "Хорош в трейде против керри на линии золота и пок-магов.",
  whyNotAlt:
    "На чистом крит-марксмене слот часто лучше отдать криту. Замена: Топор жажды / Боевой топор.",
});

add({
  id: "bfury",
  name: "Ярость берсерка",
  enName: "Berserker's Fury",
  category: "attack",
  cost: 2590,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+атака · высокий шанс крита · бонус урона крита",
  tags: ["атака", "криты", "crit", "лейла", "burst"],
  why: "Ядро крит-сборки. Без неё крит-керри не взрывает.",
  when: "2–3 слот после сапог на крит-марксмене (Лейла-стиль).",
  againstHeroIds: ["estes", "angela", "chip"],
  againstNote: "Взрывает саппортов и тонких сейвов: Эстес, Ангела, Чип.",
  whyNotAlt:
    "Не бери вместе с Золотым посохом. Против Шипованной брони врага — осторожно. Замена: AS-ветка.",
});

add({
  id: "won",
  name: "Ветер природы",
  enName: "Wind of Nature",
  category: "attack",
  cost: 1910,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "Актив: иммун к физ. урону на короткое время",
  tags: ["атака", "иммун", "сейв", "физ", "кнопка", "керри"],
  why: "Кнопка жизни маркемана против физ. фокуса и дайва.",
  when: "Слот 3–4 на золоте, как только враг собирает дайв (Чу, Линг, Фанни).",
  againstHeroIds: ["chou", "ling", "fanny", "layla"],
  againstNote: "Мастхэв vs Чу, Линг, Фанни и вражеская Лейла в крит.",
  whyNotAlt:
    "Не спасает от магии (Ксавьер, Чан'э). Замена: Розово-золотой метеор / Бессмертие.",
});

add({
  id: "rgm",
  name: "Розово-золотой метеор",
  enName: "Rose Gold Meteor",
  category: "attack",
  cost: 2120,
  hp: 0,
  physDef: 0,
  magDef: 30,
  critRed: 0,
  antiheal: 0,
  statsText: "+атака · маг. защита · щит при низком ХП",
  tags: ["атака", "щит", "маг", "маг деф", "сейв", "hybrid"],
  why: "Щит + маг. деф в атакующем слоте — против магов и смешанного фокуса.",
  when: "Когда мид врага взрывной, а слот дефа жалко отдавать полностью.",
  againstHeroIds: ["xavier", "valir", "yve", "change"],
  againstNote: "Vs Ксавьер, Валир, Ив, Чан'э — переживи первый пакет.",
  whyNotAlt:
    "Против чистого физ. дайва лучше Ветер природы. Замена: Щит Афины на танке.",
});

add({
  id: "haas",
  name: "Когти Хааса",
  enName: "Haas' Claws",
  category: "attack",
  cost: 1810,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+атака · вамп с атак · усиление на низком ХП",
  tags: ["атака", "вамп", "хил", "сустейн", "fighter"],
  why: "Вамп с автоатак — сустейн в долгом трейде и дуэлях.",
  when: "Ранний–мид слот на файтерах и вамп-ассасинах.",
  againstHeroIds: ["layla", "karrie", "ixia"],
  againstNote: "Помогает выигрывать дуэли против керри без антихила.",
  whyNotAlt:
    "Против Господства льда / Морской алебарды вамп тает. Замена: Бесконечная битва / Топор жажды.",
});

add({
  id: "sea_halberd",
  name: "Морская алебарда",
  enName: "Sea Halberd",
  category: "attack",
  cost: 2050,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 40,
  statsText: "+атака · скорость атаки · антихил с атак",
  tags: ["атака", "антихил", "хил", "вамп", "as"],
  why: "Антихил в атакующем слоте маркемана. Режет хил и вамп.",
  when: "До 3-го крупного тимфайта, если у врага Эстес / Ангела / вамп-файтер.",
  againstHeroIds: ["estes", "angela", "chou"],
  againstNote: "Мастхэв vs Эстес, Ангела и вамп-файтеры вроде Чу на жажде.",
  whyNotAlt:
    "Без хила у врага слот лучше в урон. Замена: Клинок отчаяния / Зловещий рёв.",
});

add({
  id: "hunter_strike",
  name: "Удар охотника",
  enName: "Hunter Strike",
  category: "attack",
  cost: 2010,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+атака · проникновение · ускорение после урона",
  tags: ["атака", "пробитие", "мобильность", "ассасин", "early"],
  why: "Дешёвый урон + пробитие + мобильность после удара. Идеальный ранний кор.",
  when: "1–2 слот на ассасине / файтере для темпа гангов.",
  againstHeroIds: ["xavier", "yve", "layla"],
  againstNote: "Помогает догонять и резать бэклайн: Ксавьер, Ив, Лейла.",
  whyNotAlt:
    "В лейте уступает Клинку отчаяния. Замена позже: БоД / Бесконечная битва.",
});

add({
  id: "war_axe",
  name: "Боевой топор",
  enName: "War Axe",
  category: "attack",
  cost: 2100,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+атака · кулдаун · стеки урона и дефа в бою",
  tags: ["атака", "кулдаун", "fighter", "стек", "линия опыта"],
  why: "Стеки в бою — урон и живучесть для линии опыта.",
  when: "2 слот на файтере после сапог / Топора жажды.",
  againstHeroIds: ["terizla", "chou", "khufra"],
  againstNote: "Силён в долгих трейдах vs Теризла, Чу, Хуфра на линии.",
  whyNotAlt:
    "На чистом керри-марксмене почти не берут. Замена: Бесконечная битва.",
});

add({
  id: "heptaseas",
  name: "Клинок семи морей",
  enName: "Blade of the Heptaseas",
  category: "attack",
  cost: 1950,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+атака · бонус урона из скрытности / вне боя",
  tags: ["атака", "burst", "ассасин", "гамб", "куст"],
  why: "Взрыв из куста / после паузы — инструмент ганка.",
  when: "Ранний–мид слот на убийцах от кустов (Линг-стиль).",
  againstHeroIds: ["xavier", "layla", "estes"],
  againstNote: "Наказывает одиночный бэклайн без вижена.",
  whyNotAlt:
    "В долгом открытом тимфайте слабее БоД. Замена: Удар охотника / БоД.",
});

add({
  id: "scarlet",
  name: "Алый фантом",
  enName: "Scarlet Phantom",
  category: "attack",
  cost: 2020,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+атака · крит · скорость атаки с критов",
  tags: ["атака", "криты", "скорость атаки", "crit"],
  why: "Разгон AS от критов — второй двигатель крит-сборки.",
  when: "Вместе с Яростью берсерка на крит-керри.",
  againstHeroIds: ["estes", "angela"],
  againstNote: "Ускоряет фокус тонких саппортов.",
  whyNotAlt:
    "В AS/%ХП ветке заменяется Золотым посохом. Замена: Коррозийная коса.",
});

add({
  id: "bloodlust",
  name: "Топор жажды крови",
  enName: "Bloodlust Axe",
  category: "attack",
  cost: 1970,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+атака · вамп со скиллов · снижение КД",
  tags: ["атака", "вамп", "хил", "кулдаун", "скилл"],
  why: "Вамп со скиллов + КД — кор скилл-файтеров.",
  when: "1–2 слот на Чу / Теризла-стиле после сапог.",
  againstHeroIds: ["layla", "ixia"],
  againstNote: "Сустейн в трейде против маркеманов на линии.",
  whyNotAlt:
    "Антихил врага сильно режет ценность. Замена: Боевой топор / Бесконечная битва.",
});

add({
  id: "windtalker",
  name: "Говорящий с ветром",
  enName: "Windtalker",
  category: "attack",
  cost: 1880,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+скорость атаки · крит · маг. снаряды по области",
  tags: ["атака", "криты", "as", "аое", "вейв", "маг"],
  why: "АоЕ-снаряды на скорости атаки — зачистка волны и тимфайт.",
  when: "Мид-слот на AS/крит керри против стека.",
  againstHeroIds: ["atlas", "tigreal"],
  againstNote: "Бьёт по стеку Атласа / Тигрила дополнительным АоЕ.",
  whyNotAlt:
    "Мало чистого урона в 1 цель. Замена: Клинок отчаяния / Зловещий рёв.",
});

add({
  id: "sky_piercer",
  name: "Пронзатель небес",
  enName: "Sky Piercer",
  category: "attack",
  cost: 410,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "Дешёвый урон · стеки казни после убийств",
  tags: ["атака", "снежный ком", "темп", "дешёвый", "early"],
  why: "Дешёвый темп-предмет: стеки после киллов/ассистов ускоряют снежный ком.",
  when: "Первый слот на ассасине, если уже есть кровь на карте.",
  againstHeroIds: ["fanny", "ling"],
  againstNote: "Силён в руках Фанни / Линга при ранних киллах.",
  whyNotAlt: "Без киллов — мёртвый слот. Замена: Удар охотника.",
});

add({
  id: "malefic_gun",
  name: "Зловещий пистолет",
  enName: "Malefic Gun",
  category: "attack",
  cost: 2100,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+атака · дальность атаки · пробитие",
  tags: ["атака", "дальность", "пробитие", "керри", "кайт"],
  why: "Дальность автоатак + пробитие — кайт и безопасность.",
  when: "На гиперкерри, которым критична дистанция (Лейла-стиль).",
  againstHeroIds: ["chou", "ling", "fanny"],
  againstNote: "Дистанция против дайва Чу / Линга / Фанни.",
  whyNotAlt:
    "Не заменяет Ветер природы. Замена по урону: БоД / Зловещий рёв.",
});

add({
  id: "deadly_blade",
  name: "Смертельный клинок",
  enName: "Deadly Blade",
  category: "attack",
  cost: 2000,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 40,
  statsText: "+атака · антихил · урон по героям",
  tags: ["атака", "антихил", "хил", "ассасин"],
  why: "Антихил для физ. убийц без скорости атаки.",
  when: "Vs хил-компакт, если ты не на автоатаках.",
  againstHeroIds: ["estes", "angela"],
  againstNote: "Режет Эстеса и Ангелу с киллер-слота.",
  whyNotAlt:
    "На AS-керри лучше Морская алебарда. Замена: Господство льда на танке.",
});

add({
  id: "magic_blade",
  name: "Магический клинок",
  enName: "Magic Blade",
  category: "attack",
  cost: 1970,
  hp: 0,
  physDef: 0,
  magDef: 24,
  critRed: 0,
  antiheal: 0,
  statsText: "+атака · маг. защита · щит после урона от героя",
  tags: ["атака", "щит", "маг", "сейв", "hybrid"],
  why: "Дешёвый щит + маг. деф в атакующем слоте — ранний сейв vs мида.",
  when: "1–2 слот, если мид врага давит пакетом, а БоД ещё рано.",
  againstHeroIds: ["xavier", "valir", "change"],
  againstNote: "Vs Ксавьер, Валир, Чан'э на ранней–мид фазе.",
  whyNotAlt:
    "В лейте слабее Розово-золотого метеора. Замена: РГМ / Щит Афины.",
});

add({
  id: "dragon_spear",
  name: "Копьё великого дракона",
  enName: "Great Dragon Spear",
  category: "attack",
  cost: 2140,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+атака · кулдаун · активный рывок",
  tags: ["атака", "мобильность", "кулдаун", "ассасин", "gapclose"],
  why: "Активный рывок в атакующем слоте — догон и выход.",
  when: "Когда не хватает мобильности добить / сбежать после ганга.",
  againstHeroIds: ["layla", "ixia", "yve"],
  againstNote: "Догоняет маломобильный бэклайн: Лейла, Иксия, Ив.",
  whyNotAlt:
    "Если рывок уже в ките героя — слот лучше в урон. Замена: Удар охотника / БоД.",
});

// ═══════════════════════════════════════════
// 🔮 МАГИЯ
// ═══════════════════════════════════════════
add({
  id: "lt",
  name: "Молниеносный жезл",
  enName: "Lightning Truncheon",
  category: "magic",
  cost: 2250,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+маг. сила · мана · пассив молнии по области",
  tags: ["маг", "аое", "мана", "burst", "вейв"],
  why: "Взрывной АоЕ после накопления — силён в комбо мида.",
  when: "2–3 слот на магах с пакетом скиллов (Ксавьер-стиль).",
  againstHeroIds: ["atlas", "tigreal", "terizla"],
  againstNote: "Бьёт по стеку танков после инициации.",
  whyNotAlt:
    "Против одного мобильного убийцы слабее точечного пера. Замена: Перо небес / Священный кристалл.",
});

add({
  id: "holy_crystal",
  name: "Священный кристалл",
  enName: "Holy Crystal",
  category: "magic",
  cost: 3000,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+высокий % маг. силы",
  tags: ["маг", "сила", "финальный", "апскейл"],
  why: "Чистый апскейл маг. силы. Финальный слот гипермага.",
  when: "4–5 слот, когда база силы уже собрана.",
  againstHeroIds: ["tigreal", "chip", "estes"],
  againstNote: "Пробивает толстых и сейвы через сырой множитель силы.",
  whyNotAlt:
    "Рано покупать = нет сустейна и КД. Замена раньше: Часы судьбы / Зачарованный талисман.",
});

add({
  id: "divine_glaive",
  name: "Божественная глефа",
  enName: "Divine Glaive",
  category: "magic",
  cost: 1970,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+маг. сила · маг. проникновение (растёт vs деф)",
  tags: ["маг", "пробитие", "пенетрация", "танки"],
  why: "Маг. пробитие — ответ на стек Сияющей / Афины у врага.",
  when: "Когда у 2+ врагов уже маг. деф.",
  againstHeroIds: ["tigreal", "atlas", "chip"],
  againstNote: "Мастхэв vs танк-фронт в маг. дефе.",
  whyNotAlt:
    "Против стеклянных без дефа — лишний. Замена: Священный кристалл / Молниеносный жезл.",
});

add({
  id: "fleeting",
  name: "Мимолётное время",
  enName: "Fleeting Time",
  category: "magic",
  cost: 2390,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+маг. сила · кулдаун · сброс ульты после убийства/помощи",
  tags: ["маг", "кулдаун", "ульта", "темп"],
  why: "Сброс ульты после килла/ассиста — второй тимфайт подряд.",
  when: "На героях, у которых ульта решает номер (Атлас-линк мида, Ив, Ксавьер).",
  againstHeroIds: ["atlas", "yve", "xavier"],
  againstNote: "Синергия с ультами контроля и зоны.",
  whyNotAlt:
    "Без киллов ценность падает. Замена: Зачарованный талисман / Часы судьбы.",
});

add({
  id: "genius",
  name: "Посох гения",
  enName: "Genius Wand",
  category: "magic",
  cost: 2000,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+маг. сила · проникновение · замедление на скиллах",
  tags: ["маг", "пробитие", "замедление", "early"],
  why: "Раннее пробитие + контроль скоростью. Универсальный мид-кор.",
  when: "1–2 слот почти на любом маге против лёгкого дефа.",
  againstHeroIds: ["fanny", "ling", "chou"],
  againstNote: "Замедление помогает ловить Фанни / Линга / Чу.",
  whyNotAlt:
    "Поздний стек дефа требует Глефу. Замена позже: Божественная глефа.",
});

add({
  id: "blood_wings",
  name: "Кровавые крылья",
  enName: "Blood Wings",
  category: "magic",
  cost: 3000,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+маг. сила · щит от силы",
  tags: ["маг", "щит", "сейв", "финальный"],
  why: "Щит от маг. силы — живучесть гипермага в лейте.",
  when: "5–6 слот, когда тебя фокусят в первую очередь.",
  againstHeroIds: ["ling", "fanny", "chou"],
  againstNote: "Помогает пережить вход Линга / Фанни / Чу.",
  whyNotAlt:
    "Рано вместо урона / КД — слабый темп. Замена: Зимняя корона / Бессмертие.",
});

add({
  id: "winter",
  name: "Зимняя корона",
  enName: "Winter Crown",
  category: "magic",
  cost: 1910,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "Актив: заморозка себя (неуязвимость на короткое время)",
  tags: ["маг", "сейв", "кнопка", "иммун", "заморозка"],
  why: "Кнопка «пропусти пакет» — сейв мага от дайва.",
  when: "Слот 3–4 против Чу / Линга / Фанни.",
  againstHeroIds: ["chou", "ling", "fanny"],
  againstNote: "Мастхэв vs дайв-убийц по миду.",
  whyNotAlt:
    "Не лечит и не даёт урон. Замена: Кровавые крылья / Бессмертие.",
});

add({
  id: "clock",
  name: "Часы судьбы",
  enName: "Clock of Destiny",
  category: "magic",
  cost: 1950,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+маг. сила · ХП · стеки силы и здоровья со временем",
  tags: ["маг", "хп", "стек", "early", "скейлинг"],
  why: "Стейкает силу и ХП — лучший первый крупный слот многих магов.",
  when: "1 слот после сапог на миде.",
  againstHeroIds: ["valir", "change", "yve"],
  againstNote: "База скейлинга для Валира / Чан'э / Ив.",
  whyNotAlt:
    "Поздний слот уже не нужен — стеки готовы. Замена позже: Кристалл / Глефа.",
});

add({
  id: "talisman",
  name: "Зачарованный талисман",
  enName: "Enchanted Talisman",
  category: "magic",
  cost: 1870,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+маг. сила · кулдаун · реген маны",
  tags: ["маг", "кулдаун", "мана", "реген"],
  why: "КД + мана без голода — комфорт спам-магов.",
  when: "1–2 слот, если маны не хватает на вейв + ротацию.",
  againstHeroIds: ["yve", "change", "valir"],
  againstNote: "База для спам-покера: Ив, Чан'э, Валир.",
  whyNotAlt:
    "На манах-героях с пассивой маны можно пропустить. Замена: Часы судьбы.",
});

add({
  id: "conc_energy",
  name: "Концентрированная энергия",
  enName: "Concentrated Energy",
  category: "magic",
  cost: 2020,
  hp: 400,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+маг. сила · ХП · маг. вамп",
  tags: ["маг", "вамп", "хил", "сустейн", "хп"],
  why: "Маг. вамп + ХП — сустейн в долгих файтах.",
  when: "Vs долгий пок без антихила, на героях ближнего маг. трейда.",
  againstHeroIds: ["terizla", "chou"],
  againstNote: "Помогает в трейде против линии опыта.",
  whyNotAlt:
    "Антихил врага убивает ценность. Замена: Светящийся жезл / Кровавые крылья.",
});

add({
  id: "glowing",
  name: "Светящийся жезл",
  enName: "Glowing Wand",
  category: "magic",
  cost: 2120,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+маг. сила · движение · периодический %ХП урон",
  tags: ["маг", "dot", "процент хп", "танки", "движение"],
  why: "DoT %ХП — пилит танков и раскрывает сидящих в дефе.",
  when: "2–3 слот против 2+ танков.",
  againstHeroIds: ["tigreal", "atlas", "terizla"],
  againstNote: "Мастхэв vs танк-мета: Тигрил, Атлас, Теризла.",
  whyNotAlt:
    "Против стеклянных без ХП — слабее взрывного жезла. Замена: Молниеносный жезл.",
});

add({
  id: "iqw",
  name: "Жезл ледяной королевы",
  enName: "Ice Queen Wand",
  category: "magic",
  cost: 2240,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+маг. сила · замедление на маг. уроне",
  tags: ["маг", "замедление", "контроль", "кайт"],
  why: "Сильное замедление с урона — контроль без стана.",
  when: "Против мобильных и для кайта на пок-миде.",
  againstHeroIds: ["fanny", "ling", "chou", "karrie"],
  againstNote: "Ловит Фанни / Линга / Чу и режет кайт Карри.",
  whyNotAlt:
    "Если контроль уже избыточен в ките — бери урон. Замена: Посох гения / Глефа.",
});

add({
  id: "necklace",
  name: "Ожерелье Дюранса",
  enName: "Necklace of Durance",
  category: "magic",
  cost: 2010,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 50,
  statsText: "+маг. сила · антихил ~50%",
  tags: ["маг", "антихил", "хил", "вамп"],
  why: "Антихил в маг. слоте. Режет Эстеса / Ангелу / вамп.",
  when: "До 3-го крупного тимфайта, не в 6 слот.",
  againstHeroIds: ["estes", "angela", "chip"],
  againstNote: "Обязателен vs Эстес, Ангела; полезен vs щит/хил Чипа.",
  whyNotAlt:
    "Поздний антихил = вы уже проиграли два эйса. Без хила у врага — Глефа / Кристалл.",
});

add({
  id: "starlium",
  name: "Коса Старлиума",
  enName: "Starlium Scythe",
  category: "magic",
  cost: 2100,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+маг. сила · кулдаун · вамп / гибридный пассив",
  tags: ["маг", "кулдаун", "вамп", "хил", "hybrid"],
  why: "Гибрид КД и сустейна для скилл-магов ближнего давления.",
  when: "2 слот на магах, которым нужен КД без Талисмана.",
  againstHeroIds: ["valir", "xavier"],
  againstNote: "Комфорт темпа для Валира / Ксавьера в мидгейме.",
  whyNotAlt:
    "Чистый гипермаг чаще хочет Кристалл. Замена: Талисман / Мимолётное время.",
});

add({
  id: "feather",
  name: "Перо небес",
  enName: "Feather of Heaven",
  category: "magic",
  cost: 2030,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+маг. сила · скорость атаки · он-хит маг. урон",
  tags: ["маг", "as", "скорость атаки", "онхит"],
  why: "Он-хит маг. урон на скорости атаки — для гибрид-магов с автоатаками.",
  when: "На героях, бьющих автоатаками между скиллами.",
  againstHeroIds: ["tigreal", "terizla"],
  againstNote: "Долгий DPS по танкам.",
  whyNotAlt:
    "На чистом скилл-берсте слабее Жезла. Замена: Молниеносный жезл.",
});

add({
  id: "flask",
  name: "Фляга оазиса",
  enName: "Flask of the Oasis",
  category: "magic",
  cost: 2100,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+маг. сила · усиление щитов / хила союзников",
  tags: ["маг", "щит", "хил", "саппорт", "роум"],
  why: "Усиливает щиты и хил — слот саппорт-мага / роума от магии.",
  when: "Если твой кит на щитах/хиле и нужен маг. урон в том же слоте.",
  againstHeroIds: ["estes", "angela", "chip"],
  againstNote: "Синергия с Эстесом / Ангелой / Чипом в одной команде.",
  whyNotAlt:
    "В соло-урон сборке мида почти не берут. Замена: Оракул / Талисман.",
});

add({
  id: "elegant",
  name: "Изящный самоцвет",
  enName: "Elegant Gem",
  category: "magic",
  cost: 1860,
  hp: 0,
  physDef: 0,
  magDef: 0,
  critRed: 0,
  antiheal: 0,
  statsText: "+маг. сила · ХП · реген · защита от бурста",
  tags: ["маг", "хп", "сустейн", "сейв"],
  why: "Живучесть и реген для магов, которых прессуют на линии.",
  when: "Ранний слот при жёстком ганке / давлении леса врага.",
  againstHeroIds: ["ling", "fanny", "chou"],
  againstNote: "Подушка vs ганки Линга / Фанни / Чу.",
  whyNotAlt:
    "Поздний слот лучше заменить на Кристалл / Крылья. Замена: Часы судьбы.",
});

fs.writeFileSync(
  path.join(__dirname, "..", "tmp_assets", "_items_part1.json"),
  JSON.stringify(items),
);
console.log("part1", items.length, "by cat", {
  attack: items.filter((i) => i.category === "attack").length,
  magic: items.filter((i) => i.category === "magic").length,
});
