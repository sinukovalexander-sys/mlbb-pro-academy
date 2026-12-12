import type { MapPoint } from "./types";

/**
 * Координаты в viewBox 0..100 под isometric фото Land of Dawn
 * (`public/images/map/land_of_dawn.jpg` — Sanctum Island / MLBB, не LoL).
 * Опыт ≈ верх-лево, Золото ≈ низ-право, базы: синяя низ-лево / красная верх-право.
 */
export const MAP_ZONES: MapPoint[] = [
  { id: "base_blue", x: 12, y: 88, label: "База синих", kind: "base" },
  { id: "base_red", x: 88, y: 12, label: "База красных", kind: "base" },
  { id: "tower_exp_t1", x: 26, y: 40, label: "Эксп T1", kind: "tower" },
  { id: "tower_exp_t2", x: 20, y: 58, label: "Эксп T2", kind: "tower" },
  { id: "tower_mid_t1", x: 44, y: 56, label: "Мид T1", kind: "tower" },
  { id: "tower_mid_t2", x: 36, y: 66, label: "Мид T2", kind: "tower" },
  { id: "tower_gold_t1", x: 58, y: 78, label: "Голд T1", kind: "tower" },
  { id: "tower_gold_t2", x: 70, y: 74, label: "Голд T2", kind: "tower" },
  { id: "tower_exp_enemy_t1", x: 74, y: 40, label: "Эксп враг T1", kind: "tower" },
  { id: "tower_mid_enemy_t1", x: 58, y: 40, label: "Мид враг T1", kind: "tower" },
  { id: "tower_gold_enemy_t1", x: 48, y: 22, label: "Голд враг T1", kind: "tower" },
  { id: "blue_buff", x: 30, y: 58, label: "Синий бафф", kind: "buff" },
  { id: "red_buff", x: 40, y: 74, label: "Красный бафф", kind: "buff" },
  { id: "enemy_blue", x: 70, y: 42, label: "Синий врага", kind: "buff" },
  { id: "enemy_red", x: 60, y: 26, label: "Красный врага", kind: "buff" },
  { id: "turtle_pit", x: 58, y: 36, label: "Яма Черепахи", kind: "turtle" },
  { id: "lord_pit", x: 42, y: 64, label: "Яма Лорда", kind: "lord" },
  { id: "river_mid", x: 50, y: 50, label: "Река мид", kind: "river" },
  { id: "bush_exp_river", x: 34, y: 44, label: "Куст эксп-река", kind: "bush" },
  { id: "bush_gold_river", x: 66, y: 56, label: "Куст голд-река", kind: "bush" },
  { id: "bush_mid_top", x: 48, y: 38, label: "Куст мид верх", kind: "bush" },
  { id: "bush_mid_bot", x: 52, y: 62, label: "Куст мид низ", kind: "bush" },
  { id: "bush_turtle_entry", x: 62, y: 44, label: "Вход к черепахе", kind: "bush" },
  { id: "bush_lord_entry", x: 38, y: 56, label: "Вход к лорду", kind: "bush" },
  { id: "bush_gold_tri", x: 72, y: 68, label: "Трибуш голд", kind: "bush" },
  { id: "bush_exp_tri", x: 28, y: 32, label: "Трибуш эксп", kind: "bush" },
  { id: "lane_exp", x: 24, y: 28, label: "Линия опыта", kind: "lane" },
  { id: "lane_mid", x: 50, y: 50, label: "Мид линия", kind: "lane" },
  { id: "lane_gold", x: 76, y: 72, label: "Линия золота", kind: "lane" },
];

export const ZONE_BY_ID = Object.fromEntries(
  MAP_ZONES.map((z) => [z.id, z]),
) as Record<string, MapPoint>;
