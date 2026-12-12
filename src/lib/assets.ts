import type { RoleId } from "@/data/types";

export function heroImageSrc(id: string): string {
  return `/images/heroes/${id}.png`;
}

export function itemImageSrc(id: string): string {
  return `/images/items/${id}.png`;
}

export function initialsFromName(name: string): string {
  const parts = name.replace(/['’]/g, "").trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export const ROLE_ICON: Record<RoleId, string> = {
  roam: "🛡",
  mid: "✦",
  jungle: "⚔",
  gold: "◎",
  exp: "◆",
};
