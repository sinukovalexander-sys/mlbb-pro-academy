import { Redis } from "@upstash/redis";
import { promises as fs } from "fs";
import path from "path";

export type SubPlan = "base" | "pro100";
export type SubDuration = "7" | "30" | "90" | "forever";

export type SubscriptionRecord = {
  code: string;
  plan: SubPlan;
  duration: SubDuration;
  label: string;
  playerId?: string;
  zoneId?: string;
  nickname?: string;
  deviceHashes: string[];
  maxDevices: number;
  createdAt: number;
  expiresAt: number | null;
  blocked: boolean;
  comment?: string;
};

const FILE = path.join(process.cwd(), "data", "subscriptions.json");
const PREFIX = "wga:sub:";
const INDEX = "wga:subs";

let redis: Redis | null | undefined;
let memory: Record<string, SubscriptionRecord> = {};

function getRedis(): Redis | null {
  if (redis !== undefined) return redis;
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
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

function durationMs(d: SubDuration): number | null {
  if (d === "forever") return null;
  const days = Number(d);
  return days * 24 * 60 * 60 * 1000;
}

function codeGen(): string {
  const part = () => Math.random().toString(36).slice(2, 6).toUpperCase();
  return `WG-${part()}-${part()}`;
}

async function readFile(): Promise<Record<string, SubscriptionRecord>> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    return {};
  }
}

async function writeFile(data: Record<string, SubscriptionRecord>) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(data, null, 2), "utf8");
}

export async function listSubscriptions(): Promise<SubscriptionRecord[]> {
  const r = getRedis();
  if (r) {
    const ids = (await r.smembers(INDEX)) as string[];
    const out: SubscriptionRecord[] = [];
    for (const id of ids) {
      const row = await r.get<SubscriptionRecord>(`${PREFIX}${id}`);
      if (row) out.push(row);
    }
    return out.sort((a, b) => b.createdAt - a.createdAt);
  }
  if (process.env.VERCEL) {
    return Object.values(memory).sort((a, b) => b.createdAt - a.createdAt);
  }
  const all = await readFile();
  return Object.values(all).sort((a, b) => b.createdAt - a.createdAt);
}

export async function createSubscription(input: {
  plan: SubPlan;
  duration: SubDuration;
  label?: string;
  playerId?: string;
  zoneId?: string;
  nickname?: string;
  comment?: string;
}): Promise<SubscriptionRecord> {
  const code = codeGen();
  const ms = durationMs(input.duration);
  const rec: SubscriptionRecord = {
    code,
    plan: input.plan,
    duration: input.duration,
    label:
      input.label ||
      (input.plan === "pro100" ? "PRO: До 100 звёзд" : "База"),
    playerId: input.playerId,
    zoneId: input.zoneId,
    nickname: input.nickname,
    deviceHashes: [],
    maxDevices: 2,
    createdAt: Date.now(),
    expiresAt: ms == null ? null : Date.now() + ms,
    blocked: false,
    comment: input.comment,
  };
  await save(rec);
  return rec;
}

async function save(rec: SubscriptionRecord) {
  const r = getRedis();
  if (r) {
    const ttl =
      rec.expiresAt == null
        ? undefined
        : Math.max(60, Math.ceil((rec.expiresAt - Date.now()) / 1000));
    await r.set(`${PREFIX}${rec.code}`, rec, ttl ? { ex: ttl } : undefined);
    await r.sadd(INDEX, rec.code);
    return;
  }
  if (process.env.VERCEL) {
    memory[rec.code] = rec;
    return;
  }
  const all = await readFile();
  all[rec.code] = rec;
  await writeFile(all);
}

export async function getSubscription(
  code: string,
): Promise<SubscriptionRecord | null> {
  const key = code.toUpperCase();
  const r = getRedis();
  if (r) return (await r.get<SubscriptionRecord>(`${PREFIX}${key}`)) || null;
  if (process.env.VERCEL) return memory[key] || null;
  const all = await readFile();
  return all[key] || null;
}

export async function resetSubscriptionDevices(
  code: string,
): Promise<SubscriptionRecord | null> {
  const rec = await getSubscription(code);
  if (!rec) return null;
  rec.deviceHashes = [];
  await save(rec);
  return rec;
}

export async function bindSubscriptionIdentity(
  code: string,
  identity: { playerId?: string; zoneId?: string; nickname?: string },
): Promise<SubscriptionRecord | null> {
  const rec = await getSubscription(code);
  if (!rec) return null;
  if (identity.playerId) rec.playerId = identity.playerId;
  if (identity.zoneId) rec.zoneId = identity.zoneId;
  if (identity.nickname) rec.nickname = identity.nickname;
  await save(rec);
  return rec;
}

export async function blockSubscription(
  code: string,
  blocked: boolean,
): Promise<SubscriptionRecord | null> {
  const rec = await getSubscription(code);
  if (!rec) return null;
  rec.blocked = blocked;
  await save(rec);
  return rec;
}
