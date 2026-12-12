import { Redis } from "@upstash/redis";
import { promises as fs } from "fs";
import path from "path";

export type PlayerProfile = {
  nickname: string;
  playerId: string;
  zoneId: string;
  syncCode?: string;
  syncedAt?: number;
  deviceIds: string[];
};

const FILE = path.join(process.cwd(), "data", "players.json");
const PREFIX = "wga:player:";

let redis: Redis | null | undefined;
let memory: Record<string, PlayerProfile> = {};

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

async function readFile(): Promise<Record<string, PlayerProfile>> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    return {};
  }
}

async function writeFile(data: Record<string, PlayerProfile>) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(data, null, 2), "utf8");
}

function keyOf(p: { playerId: string; zoneId: string }) {
  return `${p.zoneId}:${p.playerId}`.toLowerCase();
}

export async function savePlayerProfile(
  profile: PlayerProfile,
): Promise<PlayerProfile> {
  const key = keyOf(profile);
  const r = getRedis();
  if (r) {
    await r.set(`${PREFIX}${key}`, profile, { ex: 60 * 60 * 24 * 90 });
    if (profile.nickname) {
      await r.set(`${PREFIX}nick:${profile.nickname.toLowerCase()}`, key, {
        ex: 60 * 60 * 24 * 90,
      });
    }
  } else if (process.env.VERCEL) {
    memory[key] = profile;
  } else {
    const all = await readFile();
    all[key] = profile;
    await writeFile(all);
  }
  return profile;
}

export async function getPlayerProfile(
  playerId: string,
  zoneId: string,
): Promise<PlayerProfile | null> {
  const key = `${zoneId}:${playerId}`.toLowerCase();
  const r = getRedis();
  if (r) return (await r.get<PlayerProfile>(`${PREFIX}${key}`)) || null;
  if (process.env.VERCEL) return memory[key] || null;
  const all = await readFile();
  return all[key] || null;
}
