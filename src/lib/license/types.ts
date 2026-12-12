import type { LicensePlan } from "./public";

export type LicenseStatus =
  | "unused"
  | "active"
  | "expired"
  | "blocked"
  | "device_mismatch";

export type DeviceType = "phone" | "pc";

export type InviteStatus = "open" | "closed";

export type InviteCampaign = {
  id: string;
  code: string;
  name: string;
  limit: number | null;
  createdAt: number;
  status: InviteStatus;
  activations: number;
};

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
  /** Display name / Telegram nick (invite flow) */
  displayName?: string | null;
  deviceType?: DeviceType | null;
  /** Source group invite campaign code */
  inviteCode?: string | null;
  lastHeartbeatAt?: number | null;
  source?: "key" | "invite";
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
  inviteCode?: string | null;
  source?: "key" | "invite";
};

export type PublicInviteView = {
  code: string;
  name: string;
  limit: number | null;
  createdAt: number;
  status: InviteStatus;
  activations: number;
  link: string;
};

export type LiveParticipantView = {
  code: string;
  displayName: string;
  deviceType: DeviceType | null;
  source: string;
  inviteCode: string | null;
  online: boolean;
  minutesUsed: number;
  minutesLeft: number | null;
  expired: boolean;
  blocked: boolean;
  plan: LicensePlan;
  lastHeartbeatAt: number | null;
  activatedAt: number | null;
};
