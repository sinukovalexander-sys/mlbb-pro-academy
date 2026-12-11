import type { TrainerCase } from "./types";

export const TRAINER_CASES: TrainerCase[] = [
  // ROAM x3
  {
    id: "roam-1",
    roleId: "roam",
    title: "Сетап первой черепахи",
    situation:
      "1:30. Мид добил волну. Лесник идёт к яме. Где ты ставишь контроль/вард первым?",
    correctZoneIds: ["bush_turtle_entry", "bush_gold_river"],
    explainCorrect:
      "Вход к яме и речной куст закрывают фланги. Лесник бьёт спокойно, стил сложнее.",
    explainWrong:
      "Вард в центре ямы или у своей базы не даёт инфу о заходе. Вас ультируют из тумана, черепаха уходит.",
  },
  {
    id: "roam-2",
    roleId: "roam",
    title: "Сейв голда",
    situation:
      "Вражеский Линг мелькнул у трибуша линии золота. Куда бежишь и что закрываешь?",
    correctZoneIds: ["bush_gold_tri", "tower_gold_t1"],
    options: [
      { id: "a", label: "Сейв у голда / трибуш", correct: true },
      { id: "b", label: "Инвад синего врага соло", correct: false },
      { id: "c", label: "Стой на миде «смотреть»", correct: false },
    ],
    explainCorrect:
      "Голд без сейва кормит ассасина. Закрой трибуш и башню — темп важнее чужого баффа.",
    explainWrong:
      "Ушёл инвадить — керри линии золота умер, Линг на 2 предмета раньше. Игра сломана.",
  },
  {
    id: "roam-3",
    roleId: "roam",
    title: "Лорд без волн",
    situation:
      "8:10. Союзники хотят лорда. Три волны у ваших башен. Куда смотришь / что делаешь?",
    correctZoneIds: ["lane_mid", "lane_gold"],
    options: [
      { id: "a", label: "Сначала волны / отказ от лорда", correct: true },
      { id: "b", label: "Сразу бить лорда втёмную", correct: false },
      { id: "c", label: "Все на эксп-башню врага", correct: false },
    ],
    explainCorrect:
      "Лорд без волн = враг защищается бесплатно и стилит. Сначала карта, потом объект.",
    explainWrong:
      "Начали лорда — стил + пуш в базу. Классический фид лорда.",
  },
  // MID x3
  {
    id: "mid-1",
    roleId: "mid",
    title: "Приоритет перед черепахой",
    situation:
      "1:20. Волна у реки. Куда идёшь сразу после добивания?",
    correctZoneIds: ["bush_mid_top", "bush_turtle_entry", "river_mid"],
    explainCorrect:
      "Занимаешь речной куст/вход раньше врага — зона твоя, лес бьёт под контролем.",
    explainWrong:
      "Стоишь под вражеской мид-башней — опоздал, враг занял куст, стил 50/50.",
  },
  {
    id: "mid-2",
    roleId: "mid",
    title: "Пропажа вражеского мида",
    situation:
      "Вражеский Ксавьер пропал, твоя волна ещё жива. Что делаешь?",
    correctZoneIds: ["bush_exp_river", "lane_exp"],
    options: [
      { id: "a", label: "Пинг + осторожный взгляд на эксп/реку", correct: true },
      { id: "b", label: "Пушу дальше втёмную под T1", correct: false },
      { id: "c", label: "Иду соло в лес врага", correct: false },
    ],
    explainCorrect:
      "Пропавший мид = ганк на эксп или инвад. Пинг спасает линию, ты не кормишь.",
    explainWrong:
      "Пушишь втёмную — умираешь, враг получает килл + ротацию.",
  },
  {
    id: "mid-3",
    roleId: "mid",
    title: "Зона на лорде",
    situation:
      "Лорд бьётся. Куда ставишь контроль, чтобы не дали стил?",
    correctZoneIds: ["bush_lord_entry", "river_mid"],
    explainCorrect:
      "Контроль входа, не дно ямы. Лесник врага не заходит чисто на Возмездие.",
    explainWrong:
      "Стоял в яме мелией — тебя сносят, зона падает, лорд украден.",
  },
  // JUNGLE x3
  {
    id: "jg-1",
    roleId: "jungle",
    title: "Старт пути",
    situation:
      "0:00. Драфт под старт с красного. Куда идёшь первым?",
    correctZoneIds: ["red_buff"],
    explainCorrect:
      "Красный даёт лейш и темп на ранние дуэли/черепаху. Путь чистый.",
    explainWrong:
      "Побежал на реку «посмотреть» — потерял темп, 4 лвл к черепахе не будет.",
  },
  {
    id: "jg-2",
    roleId: "jungle",
    title: "Окно Возмездия",
    situation:
      "Черепаха 25% ХП, вражеский лесник в кусте входа. Твоё действие?",
    correctZoneIds: ["turtle_pit", "bush_turtle_entry"],
    options: [
      { id: "a", label: "Ждать окно / контроль входа, не жать рано", correct: true },
      { id: "b", label: "Возмездие сразу на 25%", correct: false },
      { id: "c", label: "Уйти фармить синий", correct: false },
    ],
    explainCorrect:
      "Раннее Возмездие проигрывает математику. Держи окно и зону входа.",
    explainWrong:
      "Жамнул рано — враг забрал на тике. Объект потерян.",
  },
  {
    id: "jg-3",
    roleId: "jungle",
    title: "Инвад без инфы",
    situation:
      "Хочешь вражеский синий. Роум на голде, вард нет. Куда лучше?",
    correctZoneIds: ["blue_buff", "red_buff"],
    options: [
      { id: "a", label: "Свой путь / свой бафф", correct: true },
      { id: "b", label: "Соло инвад синего", correct: false },
      { id: "c", label: "Стейтить лорда в 3 минуты", correct: false },
    ],
    explainCorrect:
      "Без роума и варда инвад = дарение баффа и темпа. Бери своё.",
    explainWrong:
      "Соло инвад — смерть, враг на баффе и на карте сильнее.",
  },
  // GOLD x3
  {
    id: "gold-1",
    roleId: "gold",
    title: "Ганк из трибуша",
    situation:
      "Роум врага пропал 8 сек. Ты на волне у реки. Куда отходишь?",
    correctZoneIds: ["tower_gold_t1", "tower_gold_t2"],
    explainCorrect:
      "Под башню. Трибуш сейчас зона смерти. Волна подождёт, жизнь — нет.",
    explainWrong:
      "Чекнул трибуш лицом — двойной килл врагу, спайк потерян.",
  },
  {
    id: "gold-2",
    roleId: "gold",
    title: "Черепаха далеко",
    situation:
      "Объект на стороне экспа. Ты на голде один. Что делаешь?",
    correctZoneIds: ["tower_gold_enemy_t1", "lane_gold"],
    options: [
      { id: "a", label: "Пуш своей линии / давление башни", correct: true },
      { id: "b", label: "Бежать через тёмную реку на объект", correct: false },
      { id: "c", label: "Стой в кусте без дела", correct: false },
    ],
    explainCorrect:
      "Давишь башню/волну — враг платит за объект. Бежать через реку = корм.",
    explainWrong:
      "Побежал через реку — умер, объект всё равно не взял, линия пустая.",
  },
  {
    id: "gold-3",
    roleId: "gold",
    title: "Позиция в тимфайте",
    situation:
      "Лорд-файт. Танк спереди. Куда встаёшь?",
    correctZoneIds: ["bush_mid_bot", "lord_pit"],
    options: [
      { id: "a", label: "За танком на макс. дистанции", correct: true },
      { id: "b", label: "Впереди танка в яме", correct: false },
      { id: "c", label: "Соло сплит на эксп", correct: false },
    ],
    explainCorrect:
      "Ты бьёшь сзади. Яма — для танков и контроля, не для керри.",
    explainWrong:
      "Встал впереди — ваншот, лорд врагу, слив.",
  },
  // EXP x3
  {
    id: "exp-1",
    roleId: "exp",
    title: "Фриз или пуш",
    situation:
      "Ты слабее в дуэли 1 на 1, роума нет. Где держишь волну?",
    correctZoneIds: ["tower_exp_t1", "lane_exp"],
    explainCorrect:
      "Фриз у своей T1. Безопасный фарм, ганк сложнее для врага.",
    explainWrong:
      "Пушишь к вражеской башне — умираешь, отдаёшь уровень и башню.",
  },
  {
    id: "exp-2",
    roleId: "exp",
    title: "Ротация на черепаху",
    situation:
      "1:40. Ты на эксп, до ямы 8 сек пешком. Волна под твоей башней. Решение?",
    correctZoneIds: ["tower_exp_enemy_t1", "lane_exp"],
    options: [
      { id: "a", label: "Давить башню / не опаздывать в трупы", correct: true },
      { id: "b", label: "Бежать на черепаху без шанса успеть к подготовке", correct: false },
      { id: "c", label: "Побежать на голд через базу", correct: false },
    ],
    explainCorrect:
      "Опоздавший эксп = ноль. Башня/давление ценнее прихода к трупам.",
    explainWrong:
      "Пришёл к концу файтаха — ни объекта, ни башни.",
  },
  {
    id: "exp-3",
    roleId: "exp",
    title: "Сплит под лордом",
    situation:
      "Лорд у вашей команды. Враг стекается на миде. Куда давишь?",
    correctZoneIds: ["tower_exp_enemy_t1", "tower_gold_enemy_t1"],
    explainCorrect:
      "Дальняя башня под давлением лорда. Враг рвётся — номер ломается.",
    explainWrong:
      "Стоял с пятеркой без скилла — сплит-ценность потеряна, энд медленнее.",
  },
  // extra cases for 15+
  {
    id: "roam-4",
    roleId: "roam",
    title: "Бейт ульты Атласа",
    situation:
      "Атлас с ультой, стоит у реки мида. Где показываешься для бейта?",
    correctZoneIds: ["bush_mid_bot", "river_mid"],
    options: [
      { id: "a", label: "Краткий показ у реки и отшаг к сейву", correct: true },
      { id: "b", label: "Стекнуться всей пятёркой в кусте", correct: false },
      { id: "c", label: "Игнорировать и бить лорда", correct: false },
    ],
    explainCorrect:
      "Вытащил ульту — окно 10+ сек на объект / пуш. Не стоишь в стеке под ультой.",
    explainWrong:
      "Стек в кусте — идеальная ульта Атласа, эйс.",
  },
  {
    id: "jg-4",
    roleId: "jungle",
    title: "После взятой черепахи",
    situation:
      "Черепаха ваша, враг жив. Куда сразу?",
    correctZoneIds: ["tower_mid_enemy_t1", "enemy_blue", "lane_mid"],
    explainCorrect:
      "Конвертируй в башню или бафф. Объект без конвертации — полцены.",
    explainWrong:
      "Ушёл на дальний камп — волна стоит, темп слит.",
  },
  {
    id: "mid-4",
    roleId: "mid",
    title: "Антихил тайминг",
    situation:
      "Враги Эстес + Ангела. Когда покупаешь Ожерелье Дюранса?",
    correctZoneIds: ["lane_mid"],
    options: [
      { id: "a", label: "До третьего крупного тимфайта / сразу после сапог + кора", correct: true },
      { id: "b", label: "В шестой слот «если успею»", correct: false },
      { id: "c", label: "Не нужно, урон и так хватит", correct: false },
    ],
    explainCorrect:
      "Поздний антихил = вы уже проиграли два тимфайта. Покупай рано.",
    explainWrong:
      "Ждал 6 слот — Эстес откатывает всех, объекты не берутся.",
  },
];

export function casesForRole(roleId: string): TrainerCase[] {
  return TRAINER_CASES.filter((c) => c.roleId === roleId);
}
