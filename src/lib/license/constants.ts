import "server-only";

export const MASTER_ADMIN_KEY =
  process.env.MASTER_ADMIN_KEY || "WILD_GOOSE_BOSS_2026";

export const SESSION_SECRET =
  process.env.SESSION_SECRET || `${MASTER_ADMIN_KEY}::wga-session-v1`;

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://mlbb-pro-academy.vercel.app";

/** Placeholder — Alexander can replace via TELEGRAM_CONTACT_URL env */
export const TELEGRAM_CONTACT_URL =
  process.env.TELEGRAM_CONTACT_URL || "https://t.me/wild_goose_sanya";

export const COOKIE_MASTER = "wga_master";
export const COOKIE_SESSION = "wga_session";
export const COOKIE_DEVICE = "wga_device";

export const TRIAL_SECONDS = 7200; // 120 min clean active time
export const HEARTBEAT_SECONDS = 15;
/** Participant shown online if last heartbeat within this window */
export const ONLINE_THRESHOLD_MS = 30_000;
export const MASTER_COOKIE_MAX_AGE = 60 * 60 * 24 * 365 * 10; // ~10 years
export const SESSION_COOKIE_MAX_AGE = 60 * 60 * 24 * 40; // 40 days cover

export type { LicensePlan } from "./public";
export { PLAN_LABELS, fullPlanDurationMs } from "./public";
