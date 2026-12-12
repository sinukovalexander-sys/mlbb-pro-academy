import { NextResponse } from "next/server";
import { getLiveSession, upsertLiveSession } from "@/lib/liveSession/store";
import { defaultSettings } from "@/lib/liveSession/types";

type Ctx = { params: Promise<{ nicknameOrId: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const { nicknameOrId } = await ctx.params;
  const session = await getLiveSession(decodeURIComponent(nicknameOrId));
  if (!session) {
    return NextResponse.json({ error: "Сессия не найдена" }, { status: 404 });
  }
  return NextResponse.json({ session });
}

export async function POST(req: Request, ctx: Ctx) {
  const { nicknameOrId } = await ctx.params;
  const body = await req.json().catch(() => ({}));
  const nickname =
    String(body.nickname || decodeURIComponent(nicknameOrId) || "guest").trim() ||
    "guest";
  const session = await upsertLiveSession({
    id: decodeURIComponent(nicknameOrId),
    nickname,
    role: body.role,
    pick: body.pick,
    enemies: Array.isArray(body.enemies) ? body.enemies.slice(0, 5) : undefined,
    settings: body.settings ? { ...defaultSettings(), ...body.settings } : undefined,
    battleActive: body.battleActive,
    timerSec: typeof body.timerSec === "number" ? body.timerSec : undefined,
    timerRunning: body.timerRunning,
    tips: body.tips,
    lastAdvice: body.lastAdvice,
    roomCode: body.roomCode,
  });
  return NextResponse.json({ session });
}

export async function PATCH(req: Request, ctx: Ctx) {
  const { nicknameOrId } = await ctx.params;
  const existing = await getLiveSession(decodeURIComponent(nicknameOrId));
  if (!existing) {
    return NextResponse.json({ error: "Сессия не найдена" }, { status: 404 });
  }
  const body = await req.json().catch(() => ({}));
  if (body.action === "timer-start") {
    existing.timerRunning = true;
    existing.battleActive = true;
  } else if (body.action === "timer-pause") {
    existing.timerRunning = false;
  } else if (body.action === "timer-adjust" && typeof body.delta === "number") {
    existing.timerSec = Math.max(0, existing.timerSec + body.delta);
  } else if (body.action === "timer-set" && typeof body.timerSec === "number") {
    existing.timerSec = Math.max(0, body.timerSec);
  }
  if (typeof body.lastAdvice === "string") existing.lastAdvice = body.lastAdvice;
  if (Array.isArray(body.tips)) existing.tips = body.tips;
  if (body.settings) existing.settings = { ...existing.settings, ...body.settings };
  const session = await upsertLiveSession(existing);
  return NextResponse.json({ session });
}
