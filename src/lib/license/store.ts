import { promises as fs } from "fs";
import path from "path";
import { Redis } from "@upstash/redis";
import {
  ONLINE_THRESHOLD_MS,
  SITE_URL,
  TRIAL_SECONDS,
} from "./constants";
import { fullPlanDurationMs, type LicensePlan } from "./public";
import type {
  DeviceType,
  InviteCampaign,
  LicenseRecord,
  LicenseStatus,
  LiveParticipantView,
  PublicInviteView,
  PublicLicenseView,
} from "./types";

const REDIS_PREFIX = "wga:license:";
const REDIS_INDEX = "wga:licenses";
const REDIS_INVITE_PREFIX = "wga:invite:";
const REDIS_INVITE_INDEX = "wga:invites";
const REDIS_INVITE_DEVICE = "wga:invite-device:";
const FILE_PATH = path.join(process.cwd(), "data", "license-store.json");

type FileStore = {
  licenses: Record<string, LicenseRecord>;
  invites: Record<string, InviteCampaign>;
  inviteDevices: Record<string, string>;
};

let memoryStore: FileStore = {
  licenses: {},
  invites: {},
  inviteDevices: {},
};
let redis: Redis | null | undefined;
let backendNote: "upstash" | "file" | "memory" | null = null;

function hasUpstashEnv(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN,
  );
}

function getRedis(): Redis | null {
  if (redis !== undefined) return redis;
  if (!hasUpstashEnv()) {
    redis = null;
    return null;
  }
  try {
    redis = Redis.fromEnv();
    return redis;
  } catch {
    redis = null;
    return null;
  }
}

export function getLicenseBackend(): "upstash" | "file" | "memory" {
  if (backendNote) return backendNote;
  if (hasUpstashEnv()) {
    backendNote = "upstash";
    return backendNote;
  }
  if (process.env.VERCEL) {
    backendNote = "memory";
    return backendNote;
  }
  backendNote = "file";
  return backendNote;
}

function inviteDeviceKey(inviteCode: string, deviceHash: string): string {
  return `${inviteCode.toUpperCase()}:${deviceHash}`;
}

async function readFileStore(): Promise<FileStore> {
  try {
    const raw = await fs.readFile(FILE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<FileStore>;
    return {
      licenses:
        parsed.licenses && typeof parsed.licenses === "object"
          ? parsed.licenses
          : {},
      invites:
        parsed.invites && typeof parsed.invites === "object"
          ? parsed.invites
          : {},
      inviteDevices:
        parsed.inviteDevices && typeof parsed.inviteDevices === "object"
          ? parsed.inviteDevices
          : {},
    };
  } catch {
    /* missing */
  }
  return { licenses: {}, invites: {}, inviteDevices: {} };
}

async function writeFileStore(store: FileStore): Promise<void> {
  await fs.mkdir(path.dirname(FILE_PATH), { recursive: true });
  await fs.writeFile(FILE_PATH, JSON.stringify(store, null, 2), "utf8");
}

export async function getLicense(
  code: string,
): Promise<LicenseRecord | null> {
  const key = code.trim().toUpperCase();
  const r = getRedis();
  if (r) {
    const val = await r.get<LicenseRecord>(`${REDIS_PREFIX}${key}`);
    return val ?? null;
  }
  if (getLicenseBackend() === "file") {
    const store = await readFileStore();
    return store.licenses[key] ?? null;
  }
  return memoryStore.licenses[key] ?? null;
}

export async function saveLicense(rec: LicenseRecord): Promise<void> {
  const key = rec.code.toUpperCase();
  rec.code = key;
  const r = getRedis();
  if (r) {
    await r.set(`${REDIS_PREFIX}${key}`, rec);
    await r.sadd(REDIS_INDEX, key);
    if (rec.inviteCode && rec.deviceHash) {
      await r.set(
        `${REDIS_INVITE_DEVICE}${inviteDeviceKey(rec.inviteCode, rec.deviceHash)}`,
        key,
      );
    }
    return;
  }
  if (getLicenseBackend() === "file") {
    const store = await readFileStore();
    store.licenses[key] = rec;
    if (rec.inviteCode && rec.deviceHash) {
      store.inviteDevices[
        inviteDeviceKey(rec.inviteCode, rec.deviceHash)
      ] = key;
    }
    await writeFileStore(store);
    return;
  }
  memoryStore.licenses[key] = rec;
  if (rec.inviteCode && rec.deviceHash) {
    memoryStore.inviteDevices[
      inviteDeviceKey(rec.inviteCode, rec.deviceHash)
    ] = key;
  }
}

export async function listLicenses(): Promise<LicenseRecord[]> {
  const r = getRedis();
  if (r) {
    const codes = (await r.smembers(REDIS_INDEX)) as string[];
    if (!codes.length) return [];
    const rows = await Promise.all(
      codes.map((c) => r.get<LicenseRecord>(`${REDIS_PREFIX}${c}`)),
    );
    return rows.filter(Boolean) as LicenseRecord[];
  }
  if (getLicenseBackend() === "file") {
    const store = await readFileStore();
    return Object.values(store.licenses);
  }
  return Object.values(memoryStore.licenses);
}

export async function getInvite(
  code: string,
): Promise<InviteCampaign | null> {
  const key = code.trim().toUpperCase();
  const r = getRedis();
  if (r) {
    const val = await r.get<InviteCampaign>(`${REDIS_INVITE_PREFIX}${key}`);
    return val ?? null;
  }
  if (getLicenseBackend() === "file") {
    const store = await readFileStore();
    return store.invites[key] ?? null;
  }
  return memoryStore.invites[key] ?? null;
}

export async function saveInvite(inv: InviteCampaign): Promise<void> {
  const key = inv.code.toUpperCase();
  inv.code = key;
  inv.id = key;
  const r = getRedis();
  if (r) {
    await r.set(`${REDIS_INVITE_PREFIX}${key}`, inv);
    await r.sadd(REDIS_INVITE_INDEX, key);
    return;
  }
  if (getLicenseBackend() === "file") {
    const store = await readFileStore();
    store.invites[key] = inv;
    await writeFileStore(store);
    return;
  }
  memoryStore.invites[key] = inv;
}

export async function listInvites(): Promise<InviteCampaign[]> {
  const r = getRedis();
  if (r) {
    const codes = (await r.smembers(REDIS_INVITE_INDEX)) as string[];
    if (!codes.length) return [];
    const rows = await Promise.all(
      codes.map((c) => r.get<InviteCampaign>(`${REDIS_INVITE_PREFIX}${c}`)),
    );
    return rows.filter(Boolean) as InviteCampaign[];
  }
  if (getLicenseBackend() === "file") {
    const store = await readFileStore();
    return Object.values(store.invites);
  }
  return Object.values(memoryStore.invites);
}

export async function findLicenseByInviteDevice(
  inviteCode: string,
  deviceHash: string,
): Promise<LicenseRecord | null> {
  const mapKey = inviteDeviceKey(inviteCode, deviceHash);
  const r = getRedis();
  if (r) {
    const licenseCode = await r.get<string>(`${REDIS_INVITE_DEVICE}${mapKey}`);
    if (!licenseCode) return null;
    return getLicense(licenseCode);
  }
  if (getLicenseBackend() === "file") {
    const store = await readFileStore();
    const licenseCode = store.inviteDevices[mapKey];
    if (!licenseCode) return null;
    return store.licenses[licenseCode] ?? null;
  }
  const licenseCode = memoryStore.inviteDevices[mapKey];
  if (!licenseCode) return null;
  return memoryStore.licenses[licenseCode] ?? null;
}

export function computeStatus(rec: LicenseRecord): {
  status: LicenseStatus;
  statusLabel: string;
  remainingMinutes: number | null;
} {
  if (rec.blocked) {
    return { status: "blocked", statusLabel: "Заблокирован", remainingMinutes: null };
  }
  if (!rec.activatedAt) {
    return {
      status: "unused",
      statusLabel: "Не активирован",
      remainingMinutes: null,
    };
  }
  if (rec.plan === "trial") {
    const rem = rec.remainingSeconds ?? 0;
    if (rem <= 0) {
      return { status: "expired", statusLabel: "Истёк", remainingMinutes: 0 };
    }
    const mins = Math.ceil(rem / 60);
    return {
      status: "active",
      statusLabel: `Активен — осталось ${mins} мин`,
      remainingMinutes: mins,
    };
  }
  if (rec.expiresAt && Date.now() > rec.expiresAt) {
    return { status: "expired", statusLabel: "Истёк", remainingMinutes: null };
  }
  const leftMs = (rec.expiresAt ?? 0) - Date.now();
  const mins = Math.max(0, Math.ceil(leftMs / 60000));
  return {
    status: "active",
    statusLabel: `Активен — осталось ${mins} мин`,
    remainingMinutes: mins,
  };
}

export function toPublicView(rec: LicenseRecord): PublicLicenseView {
  const { status, statusLabel, remainingMinutes } = computeStatus(rec);
  return {
    code: rec.code,
    plan: rec.plan,
    friendName: rec.friendName,
    comment: rec.comment,
    createdAt: rec.createdAt,
    activatedAt: rec.activatedAt,
    blocked: rec.blocked,
    status,
    statusLabel,
    remainingMinutes,
    link: `${SITE_URL}/?key=${rec.code}`,
    inviteCode: rec.inviteCode ?? null,
    source: rec.source ?? (rec.inviteCode ? "invite" : "key"),
  };
}

export function toPublicInviteView(inv: InviteCampaign): PublicInviteView {
  return {
    code: inv.code,
    name: inv.name,
    limit: inv.limit,
    createdAt: inv.createdAt,
    status: inv.status,
    activations: inv.activations,
    link: `${SITE_URL}/?invite=${inv.code}`,
  };
}

export function toLiveParticipant(
  rec: LicenseRecord,
  inviteNameByCode: Map<string, string>,
): LiveParticipantView | null {
  if (!rec.activatedAt && !rec.inviteCode) return null;
  // Show activated invite members + any activated personal keys with display info
  if (!rec.activatedAt) return null;

  const { status, remainingMinutes } = computeStatus(rec);
  const expired = status === "expired" || (rec.plan === "trial" && (rec.remainingSeconds ?? 0) <= 0);

  let minutesUsed = 0;
  if (rec.plan === "trial") {
    const rem = Math.max(0, rec.remainingSeconds ?? 0);
    minutesUsed = Math.max(0, Math.floor((TRIAL_SECONDS - rem) / 60));
  } else if (rec.activatedAt) {
    minutesUsed = Math.max(
      0,
      Math.floor((Date.now() - rec.activatedAt) / 60000),
    );
  }

  const inviteCode = rec.inviteCode ?? null;
  const source = inviteCode
    ? inviteNameByCode.get(inviteCode.toUpperCase()) || inviteCode
    : "Личный ключ";

  const online =
    !rec.blocked &&
    !expired &&
    typeof rec.lastHeartbeatAt === "number" &&
    Date.now() - rec.lastHeartbeatAt < ONLINE_THRESHOLD_MS;

  return {
    code: rec.code,
    displayName: rec.displayName || rec.friendName || "—",
    deviceType: rec.deviceType ?? null,
    source,
    inviteCode,
    online,
    minutesUsed,
    minutesLeft: expired ? 0 : remainingMinutes,
    expired,
    blocked: rec.blocked,
    plan: rec.plan,
    lastHeartbeatAt: rec.lastHeartbeatAt ?? null,
    activatedAt: rec.activatedAt,
  };
}

export async function createLicense(input: {
  code: string;
  plan: LicensePlan;
  friendName: string;
  comment: string;
}): Promise<LicenseRecord> {
  const rec: LicenseRecord = {
    code: input.code.toUpperCase(),
    plan: input.plan,
    friendName: input.friendName.trim() || "Друг",
    comment: input.comment.trim(),
    createdAt: Date.now(),
    activatedAt: null,
    deviceHash: null,
    remainingSeconds: input.plan === "trial" ? TRIAL_SECONDS : null,
    expiresAt: null,
    blocked: false,
    source: "key",
    inviteCode: null,
    displayName: null,
    deviceType: null,
    lastHeartbeatAt: null,
  };
  await saveLicense(rec);
  return rec;
}

export async function createInviteCampaign(input: {
  code: string;
  name: string;
  limit: number | null;
}): Promise<InviteCampaign> {
  const inv: InviteCampaign = {
    id: input.code.toUpperCase(),
    code: input.code.toUpperCase(),
    name: input.name.trim() || "Группа TG",
    limit: input.limit,
    createdAt: Date.now(),
    status: "open",
    activations: 0,
  };
  await saveInvite(inv);
  return inv;
}

export async function createInviteMemberSession(input: {
  personalCode: string;
  invite: InviteCampaign;
  displayName: string;
  deviceHash: string;
  deviceType: DeviceType;
}): Promise<LicenseRecord> {
  const now = Date.now();
  const name = input.displayName.trim() || "Участник";
  const rec: LicenseRecord = {
    code: input.personalCode.toUpperCase(),
    plan: "trial",
    friendName: name,
    displayName: name,
    comment: `invite:${input.invite.code}`,
    createdAt: now,
    activatedAt: now,
    deviceHash: input.deviceHash,
    remainingSeconds: TRIAL_SECONDS,
    expiresAt: null,
    blocked: false,
    inviteCode: input.invite.code,
    deviceType: input.deviceType,
    lastHeartbeatAt: now,
    source: "invite",
  };
  await saveLicense(rec);

  input.invite.activations += 1;
  await saveInvite(input.invite);

  return rec;
}

export function activateOnDevice(
  rec: LicenseRecord,
  deviceHash: string,
): { ok: true; record: LicenseRecord } | { ok: false; reason: "blocked" | "device_mismatch" | "expired" } {
  if (rec.blocked) return { ok: false, reason: "blocked" };

  if (rec.activatedAt && rec.deviceHash) {
    if (rec.deviceHash !== deviceHash) {
      return { ok: false, reason: "device_mismatch" };
    }
    const { status } = computeStatus(rec);
    if (status === "expired") return { ok: false, reason: "expired" };
    return { ok: true, record: rec };
  }

  const now = Date.now();
  rec.activatedAt = now;
  rec.deviceHash = deviceHash;
  rec.lastHeartbeatAt = now;
  if (rec.plan === "trial") {
    rec.remainingSeconds = rec.remainingSeconds ?? TRIAL_SECONDS;
    rec.expiresAt = null;
  } else {
    const dur = fullPlanDurationMs(rec.plan) ?? 0;
    rec.expiresAt = now + dur;
    rec.remainingSeconds = null;
  }
  return { ok: true, record: rec };
}

export function upgradeLicenseToFull7(rec: LicenseRecord): LicenseRecord {
  const now = Date.now();
  rec.plan = "full7";
  rec.remainingSeconds = null;
  rec.expiresAt = now + (fullPlanDurationMs("full7") ?? 0);
  if (!rec.activatedAt) {
    rec.activatedAt = now;
  }
  rec.blocked = false;
  return rec;
}
