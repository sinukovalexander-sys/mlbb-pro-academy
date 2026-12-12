import patchJson from "../../data/patch.json";

export type Top10Entry = {
  rank: number;
  heroId: string;
  name: string;
  role: string;
  tier: string;
  pr: number;
  br: number;
  wr: number;
  whyPick: string;
  whyBan: string;
};

export type PatchMeta = {
  updatedAt: string;
  updatedAtDisplay?: string;
  patch: string;
  source: string;
  notes: string;
  badge?: string;
  scopes?: string[];
  top10?: Top10Entry[];
  tiers: Array<{
    hero: string;
    role: string;
    tier: string;
    note: string;
    pr?: number;
    br?: number;
    wr?: number;
  }>;
  changes: Array<{
    target: string;
    type: string;
    text: string;
  }>;
};

export const PATCH = patchJson as PatchMeta;

export function formatPatchBadge(meta?: Partial<PatchMeta> | null): string {
  const m = meta || PATCH;
  if (m.badge) return m.badge;
  const display =
    m.updatedAtDisplay ||
    (m.updatedAt
      ? m.updatedAt.split("-").reverse().join(".")
      : new Date().toLocaleDateString("ru-RU"));
  return `🟢 Данные и сборки актуальны на: ${display} • Патч ${m.patch || "авто"}`;
}
