import type { MapPoint } from "./types";

/** Координаты в viewBox 0..100 (процентная сетка карты) */
export const MAP_ZONES: MapPoint[] = [
  { id: "base_blue", x: 12, y: 88, label: "База синих", kind: "base" },
  { id: "base_red", x: 88, y: 12, label: "База красных", kind: "base" },
  { id: "tower_exp_t1", x: 18, y: 55, label: "Эксп T1", kind: "tower" },
  { id: "tower_exp_t2", x: 22, y: 72, label: "Эксп T2", kind: "tower" },
  { id: "tower_mid_t1", x: 42, y: 58, label: "Мид T1", kind: "tower" },
  { id: "tower_mid_t2", x: 35, y: 68, label: "Мид T2", kind: "tower" },
  { id: "tower_gold_t1", x: 55, y: 82, label: "Голд T1", kind: "tower" },
  { id: "tower_gold_t2", x: 68, y: 78, label: "Голд T2", kind: "tower" },
  { id: "tower_exp_enemy_t1", x: 82, y: 45, label: "Эксп враг T1", kind: "tower" },
  { id: "tower_mid_enemy_t1", x: 58, y: 42, label: "Мид враг T1", kind: "tower" },
  { id: "tower_gold_enemy_t1", x: 45, y: 18, label: "Голд враг T1", kind: "tower" },
  { id: "blue_buff", x: 28, y: 62, label: "Синий бафф", kind: "buff" },
  { id: "red_buff", x: 38, y: 78, label: "Красный бафф", kind: "buff" },
  { id: "enemy_blue", x: 72, y: 38, label: "Синий врага", kind: "buff" },
  { id: "enemy_red", x: 62, y: 22, label: "Красный врага", kind: "buff" },
  { id: "turtle_pit", x: 58, y: 42, label: "Яма Черепахи", kind: "turtle" },
  { id: "lord_pit", x: 42, y: 58, label: "Яма Лорда", kind: "lord" },
  { id: "river_mid", x: 50, y: 50, label: "Река мид", kind: "river" },
  { id: "bush_exp_river", x: 32, y: 48, label: "Куст эксп-река", kind: "bush" },
  { id: "bush_gold_river", x: 68, y: 52, label: "Куст голд-река", kind: "bush" },
  { id: "bush_mid_top", x: 48, y: 38, label: "Куст мид верх", kind: "bush" },
  { id: "bush_mid_bot", x: 52, y: 62, label: "Куст мид низ", kind: "bush" },
  { id: "bush_turtle_entry", x: 62, y: 48, label: "Вход к черепахе", kind: "bush" },
  { id: "bush_lord_entry", x: 38, y: 52, label: "Вход к лорду", kind: "bush" },
  { id: "bush_gold_tri", x: 72, y: 68, label: "Трибуш голд", kind: "bush" },
  { id: "bush_exp_tri", x: 28, y: 32, label: "Трибуш эксп", kind: "bush" },
  { id: "lane_exp", x: 20, y: 40, label: "Линия опыта", kind: "lane" },
  { id: "lane_mid", x: 50, y: 50, label: "Мид линия", kind: "lane" },
  { id: "lane_gold", x: 80, y: 60, label: "Линия золота", kind: "lane" },
];

export const ZONE_BY_ID = Object.fromEntries(
  MAP_ZONES.map((z) => [z.id, z]),
) as Record<string, MapPoint>;
