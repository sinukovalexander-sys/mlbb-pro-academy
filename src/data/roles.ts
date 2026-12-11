import type { RoleMeta } from "./types";

export const ROLES: RoleMeta[] = [
  {
    id: "roam",
    name: "Роум",
    short: "Роум",
    color: "#F59E0B",
    focus: "Вард, ротация, сейв кнопки",
  },
  {
    id: "mid",
    name: "Мид",
    short: "Мид",
    color: "#3B82F6",
    focus: "Приоритет волны + ротация на объект",
  },
  {
    id: "jungle",
    name: "Лес",
    short: "Лес",
    color: "#22C55E",
    focus: "Темп фарма, Retribution, контроль объекта",
  },
  {
    id: "gold",
    name: "Линия Золота",
    short: "Голд",
    color: "#EAB308",
    focus: "Фарм без смертей, позиция в файте",
  },
  {
    id: "exp",
    name: "Линия Опыта",
    short: "Эксп",
    color: "#A855F7",
    focus: "Давление башни, TP-тайминг, 1v1",
  },
];

export function getRole(id: string): RoleMeta {
  return ROLES.find((r) => r.id === id) ?? ROLES[0];
}
