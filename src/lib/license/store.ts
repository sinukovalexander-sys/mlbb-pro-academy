import { promises as fs } from "fs";
import path from "path";
import { Redis } from "@upstash/redis";
import { SITE_URL, TRIAL_SECONDS } from "./constants";
import { fullPlanDurationMs, type LicensePlan } from "./public";
import type { LicenseRecord, LicenseStatus, PublicLicenseView } from "./types";

const REDIS_PREFIX = "wga:license:";
const REDIS_INDEX = "wga:licenses";
const FILE_PATH = path.join(process.cwd(), "data", "license-store.json");

type FileStore = { licenses: Record<string, LicenseRecord> };

let memoryStore: FileStore = { licenses: {} };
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
  // Serverless / Vercel: file store is ephemeral — prefer memory with warning
  if (process.env.VERCEL) {
    backendNote = "memory";
    return backendNote;
  }
  backendNote = "file";
  return backendNote;
}

async function readFileStore(): Promise<FileStore> {
  try {
    const raw = await fs.readFile(FILE_PATH, "utf8");
    const parsed = JSON.parse(raw) as FileStore;
    if (parsed && typeof parsed.licenses === "object") return parsed;
  } catch {
    /* missing */
  }
  return { licenses: {} };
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
    return;
  }
  if (getLicenseBackend() === "file") {
    const store = await readFileStore();
    store.licenses[key] = rec;
    await writeFileStore(store);
    return;
  }
  memoryStore.licenses[key] = rec;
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
  };
  await saveLicense(rec);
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
    // Re-open same device — check expiry
    const { status } = computeStatus(rec);
    if (status === "expired") return { ok: false, reason: "expired" };
    return { ok: true, record: rec };
  }

  const now = Date.now();
  rec.activatedAt = now;
  rec.deviceHash = deviceHash;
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
