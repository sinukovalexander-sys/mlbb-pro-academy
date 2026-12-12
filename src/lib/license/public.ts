/** Safe for client bundles — no secrets. */

export const PUBLIC_SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://mlbb-pro-academy.vercel.app";

/** Edit via TELEGRAM_CONTACT_URL on server; client uses NEXT_PUBLIC or placeholder */
export const PUBLIC_TELEGRAM_URL =
  process.env.NEXT_PUBLIC_TELEGRAM_CONTACT_URL ||
  "https://t.me/wild_goose_sanya";

export const PUBLIC_TRIAL_MINUTES = 120;

export type LicensePlan = "trial" | "full7" | "full30";

export const PLAN_LABELS: Record<LicensePlan, string> = {
  trial: "Пробный (120 мин)",
  full7: "Полный (7 дней)",
  full30: "Полный (30 дней)",
};

export function fullPlanDurationMs(plan: LicensePlan): number | null {
  if (plan === "full7") return 7 * 24 * 60 * 60 * 1000;
  if (plan === "full30") return 30 * 24 * 60 * 60 * 1000;
  return null;
}
