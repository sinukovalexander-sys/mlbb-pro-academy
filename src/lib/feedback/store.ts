import { promises as fs } from "fs";
import path from "path";
import { Redis } from "@upstash/redis";
import type {
  FeedbackDevice,
  FeedbackRecord,
  FeedbackTopic,
} from "./types";

export type { FeedbackDevice, FeedbackRecord, FeedbackTopic } from "./types";

const REDIS_PREFIX = "wga:feedback:";
const REDIS_INDEX = "wga:feedbacks";
const REDIS_RATE = "wga:feedback-rate:";
const FILE_PATH = path.join(process.cwd(), "data", "feedback-store.json");
const RATE_MS = 60_000;

type FileStore = {
  items: Record<string, FeedbackRecord>;
  rates: Record<string, number>;
};

let memoryStore: FileStore = { items: {}, rates: {} };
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

export function getFeedbackBackend(): "upstash" | "file" | "memory" {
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

async function readFileStore(): Promise<FileStore> {
  try {
    const raw = await fs.readFile(FILE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<FileStore>;
    return {
      items:
        parsed.items && typeof parsed.items === "object" ? parsed.items : {},
      rates:
        parsed.rates && typeof parsed.rates === "object" ? parsed.rates : {},
    };
  } catch {
    /* missing */
  }
  return { items: {}, rates: {} };
}

async function writeFileStore(store: FileStore): Promise<void> {
  await fs.mkdir(path.dirname(FILE_PATH), { recursive: true });
  await fs.writeFile(FILE_PATH, JSON.stringify(store, null, 2), "utf8");
}

function newId(): string {
  return `FB_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`.toUpperCase();
}

export async function checkFeedbackRate(
  deviceHash: string,
): Promise<{ ok: true } | { ok: false; retryAfterSec: number }> {
  const key = deviceHash.slice(0, 64) || "anon";
  const now = Date.now();
  const r = getRedis();
  if (r) {
    const last = await r.get<number>(`${REDIS_RATE}${key}`);
    if (typeof last === "number" && now - last < RATE_MS) {
      return {
        ok: false,
        retryAfterSec: Math.ceil((RATE_MS - (now - last)) / 1000),
      };
    }
    return { ok: true };
  }
  if (getFeedbackBackend() === "file") {
    const store = await readFileStore();
    const last = store.rates[key] ?? 0;
    if (now - last < RATE_MS) {
      return {
        ok: false,
        retryAfterSec: Math.ceil((RATE_MS - (now - last)) / 1000),
      };
    }
    return { ok: true };
  }
  const last = memoryStore.rates[key] ?? 0;
  if (now - last < RATE_MS) {
    return {
      ok: false,
      retryAfterSec: Math.ceil((RATE_MS - (now - last)) / 1000),
    };
  }
  return { ok: true };
}

async function markRate(deviceHash: string): Promise<void> {
  const key = deviceHash.slice(0, 64) || "anon";
  const now = Date.now();
  const r = getRedis();
  if (r) {
    await r.set(`${REDIS_RATE}${key}`, now, { ex: 120 });
    return;
  }
  if (getFeedbackBackend() === "file") {
    const store = await readFileStore();
    store.rates[key] = now;
    await writeFileStore(store);
    return;
  }
  memoryStore.rates[key] = now;
}

export async function createFeedback(
  input: Omit<FeedbackRecord, "id" | "createdAt" | "read">,
): Promise<FeedbackRecord> {
  const rate = await checkFeedbackRate(input.deviceHash);
  if (!rate.ok) {
    throw Object.assign(new Error("rate_limited"), {
      retryAfterSec: rate.retryAfterSec,
    });
  }

  const rec: FeedbackRecord = {
    ...input,
    id: newId(),
    createdAt: Date.now(),
    read: false,
  };

  const r = getRedis();
  if (r) {
    await r.set(`${REDIS_PREFIX}${rec.id}`, rec);
    await r.sadd(REDIS_INDEX, rec.id);
    await markRate(input.deviceHash);
    return rec;
  }

  if (getFeedbackBackend() === "file") {
    const store = await readFileStore();
    store.items[rec.id] = rec;
    store.rates[input.deviceHash.slice(0, 64) || "anon"] = Date.now();
    await writeFileStore(store);
    return rec;
  }

  memoryStore.items[rec.id] = rec;
  memoryStore.rates[input.deviceHash.slice(0, 64) || "anon"] = Date.now();
  return rec;
}

export async function listFeedback(): Promise<FeedbackRecord[]> {
  const r = getRedis();
  if (r) {
    const ids = (await r.smembers(REDIS_INDEX)) as string[];
    const rows = await Promise.all(
      ids.map((id) => r.get<FeedbackRecord>(`${REDIS_PREFIX}${id}`)),
    );
    return rows
      .filter((x): x is FeedbackRecord => Boolean(x))
      .sort((a, b) => b.createdAt - a.createdAt);
  }
  if (getFeedbackBackend() === "file") {
    const store = await readFileStore();
    return Object.values(store.items).sort((a, b) => b.createdAt - a.createdAt);
  }
  return Object.values(memoryStore.items).sort(
    (a, b) => b.createdAt - a.createdAt,
  );
}

export async function markFeedbackRead(
  id: string,
  read = true,
): Promise<FeedbackRecord | null> {
  const key = id.trim().toUpperCase();
  const r = getRedis();
  if (r) {
    const rec = await r.get<FeedbackRecord>(`${REDIS_PREFIX}${key}`);
    if (!rec) return null;
    const next = { ...rec, read };
    await r.set(`${REDIS_PREFIX}${key}`, next);
    return next;
  }
  if (getFeedbackBackend() === "file") {
    const store = await readFileStore();
    const rec = store.items[key];
    if (!rec) return null;
    store.items[key] = { ...rec, read };
    await writeFileStore(store);
    return store.items[key];
  }
  const rec = memoryStore.items[key];
  if (!rec) return null;
  memoryStore.items[key] = { ...rec, read };
  return memoryStore.items[key];
}

export async function deleteFeedback(id: string): Promise<boolean> {
  const key = id.trim().toUpperCase();
  const r = getRedis();
  if (r) {
    const existed = await r.exists(`${REDIS_PREFIX}${key}`);
    await r.del(`${REDIS_PREFIX}${key}`);
    await r.srem(REDIS_INDEX, key);
    return existed === 1;
  }
  if (getFeedbackBackend() === "file") {
    const store = await readFileStore();
    if (!store.items[key]) return false;
    delete store.items[key];
    await writeFileStore(store);
    return true;
  }
  if (!memoryStore.items[key]) return false;
  delete memoryStore.items[key];
  return true;
}
