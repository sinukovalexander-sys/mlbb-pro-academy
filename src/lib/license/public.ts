/** Safe for client bundles — no secrets. */

export const PUBLIC_SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://mlbb-pro-academy.vercel.app";

/** Edit via TELEGRAM_CONTACT_URL on server; client uses NEXT_PUBLIC or placeholder */
export const PUBLIC_TELEGRAM_URL =
  process.env.NEXT_PUBLIC_TELEGRAM_CONTACT_URL ||
  "https://t.me/wild_goose_sanya";

export const PUBLIC_TRIAL_MINUTES = 120;

export type LicensePlan = "trial" | "full7" | "full30";

/** Admin create-form modes (group is not a personal LicensePlan). */
export type CreateLinkMode = "group" | LicensePlan;

export const PLAN_LABELS: Record<LicensePlan, string> = {
  trial: "Пробный (120 мин)",
  full7: "Полный (7 дней)",
  full30: "Полный (30 дней)",
};

export const CREATE_LINK_OPTIONS: { value: CreateLinkMode; label: string }[] = [
  {
    value: "group",
    label: "📢 Групповая ссылка для Telegram (120 мин каждому участнику)",
  },
  { value: "trial", label: PLAN_LABELS.trial },
  { value: "full7", label: PLAN_LABELS.full7 },
  { value: "full30", label: PLAN_LABELS.full30 },
];

export function fullPlanDurationMs(plan: LicensePlan): number | null {
  if (plan === "full7") return 7 * 24 * 60 * 60 * 1000;
  if (plan === "full30") return 30 * 24 * 60 * 60 * 1000;
  return null;
}
