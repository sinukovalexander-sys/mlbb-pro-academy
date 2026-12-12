import type { LicensePlan } from "./public";

export type LicenseStatus =
  | "unused"
  | "active"
  | "expired"
  | "blocked"
  | "device_mismatch";

export type LicenseRecord = {
  code: string;
  plan: LicensePlan;
  friendName: string;
  comment: string;
  createdAt: number;
  activatedAt: number | null;
  deviceHash: string | null;
  /** Remaining clean active seconds for trial */
  remainingSeconds: number | null;
  /** Wall-clock expiry for full plans */
  expiresAt: number | null;
  blocked: boolean;
};

export type SessionPayload = {
  v: 1;
  licenseId: string;
  plan: LicensePlan;
  deviceHash: string;
  remainingSeconds: number | null;
  expiresAt: number | null;
  activatedAt: number;
};

export type AccessState =
  | { ok: true; master: true }
  | {
      ok: true;
      master: false;
      session: SessionPayload;
      remainingSeconds: number | null;
      expiresAt: number | null;
    }
  | {
      ok: false;
      reason:
        | "none"
        | "expired"
        | "blocked"
        | "device_mismatch"
        | "invalid";
      remainingSeconds?: number;
    };

export type PublicLicenseView = {
  code: string;
  plan: LicensePlan;
  friendName: string;
  comment: string;
  createdAt: number;
  activatedAt: number | null;
  blocked: boolean;
  statusLabel: string;
  status: LicenseStatus;
  link: string;
  remainingMinutes: number | null;
};
