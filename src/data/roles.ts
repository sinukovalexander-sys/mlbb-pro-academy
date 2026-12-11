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
    focus: "Темп фарма, Возмездие, контроль объекта",
  },
  {
    id: "gold",
    name: "Линия золота",
    short: "Золото",
    color: "#EAB308",
    focus: "Фарм без смертей, позиция в файте",
  },
  {
    id: "exp",
    name: "Линия опыта",
    short: "Опыт",
    color: "#A855F7",
    focus: "Давление башни, тайминг ТП, 1 на 1",
  },
];

export function getRole(id: string): RoleMeta {
  return ROLES.find((r) => r.id === id) ?? ROLES[0];
}
