import { Redis } from "@upstash/redis";
import { promises as fs } from "fs";
import path from "path";
import {
  DEFAULT_LIVE_SETTINGS,
  type LiveSession,
  type LiveTrainerSettings,
} from "./types";

export type { LiveCoachMode, LiveSession, LiveTrainerSettings } from "./types";
export { defaultSettings, DEFAULT_LIVE_SETTINGS } from "./types";

const FILE = path.join(process.cwd(), "data", "live-sessions.json");
const PREFIX = "wga:live:";
const INDEX = "wga:live-index";

let redis: Redis | null | undefined;
let memory: Record<string, LiveSession> = {};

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

async function readFile(): Promise<Record<string, LiveSession>> {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    return JSON.parse(raw) as Record<string, LiveSession>;
  } catch {
    return {};
  }
}

async function writeFile(data: Record<string, LiveSession>) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(data, null, 2), "utf8");
}

function roomCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export async function upsertLiveSession(
  input: Partial<LiveSession> & { nickname: string },
): Promise<LiveSession> {
  const id = (input.id || input.nickname || "guest").toLowerCase().replace(/\s+/g, "-");
  const existing = await getLiveSession(id);
  const session: LiveSession = {
    id,
    roomCode: input.roomCode || existing?.roomCode || roomCode(),
    nickname: input.nickname,
    role: input.role ?? existing?.role ?? "jungle",
    pick: input.pick ?? existing?.pick ?? "",
    enemies: input.enemies ?? existing?.enemies ?? [],
    settings: {
      ...DEFAULT_LIVE_SETTINGS,
      ...(existing?.settings || {}),
      ...(input.settings || {}),
    } as LiveTrainerSettings,
    battleActive: input.battleActive ?? existing?.battleActive ?? false,
    timerSec: input.timerSec ?? existing?.timerSec ?? 0,
    timerRunning: input.timerRunning ?? existing?.timerRunning ?? false,
    tips: input.tips ?? existing?.tips ?? [],
    lastAdvice: input.lastAdvice ?? existing?.lastAdvice ?? "",
    updatedAt: Date.now(),
  };

  const r = getRedis();
  if (r) {
    await r.set(`${PREFIX}${id}`, session, { ex: 60 * 60 * 12 });
    await r.set(`${PREFIX}room:${session.roomCode}`, id, { ex: 60 * 60 * 12 });
    await r.sadd(INDEX, id);
  } else if (process.env.VERCEL) {
    memory[id] = session;
  } else {
    const all = await readFile();
    all[id] = session;
    await writeFile(all);
  }
  return session;
}

export async function getLiveSession(
  nicknameOrId: string,
): Promise<LiveSession | null> {
  const key = nicknameOrId.toLowerCase().replace(/\s+/g, "-");
  const r = getRedis();
  if (r) {
    const byId = await r.get<LiveSession>(`${PREFIX}${key}`);
    if (byId) return byId;
    if (/^\d{4}$/.test(key)) {
      const id = await r.get<string>(`${PREFIX}room:${key}`);
      if (id) return (await r.get<LiveSession>(`${PREFIX}${id}`)) || null;
    }
    return null;
  }
  if (process.env.VERCEL) {
    if (memory[key]) return memory[key];
    if (/^\d{4}$/.test(key)) {
      return (
        Object.values(memory).find((s) => s?.roomCode === key) || null
      );
    }
    return null;
  }
  const all = await readFile();
  if (all[key]) return all[key];
  if (/^\d{4}$/.test(key)) {
    return Object.values(all).find((s) => s.roomCode === key) || null;
  }
  return null;
}
