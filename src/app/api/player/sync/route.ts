import { NextResponse } from "next/server";
import { savePlayerProfile, getPlayerProfile } from "@/lib/player/store";

/**
 * Sync Player ID + Zone ID + nickname.
 * Real Moonton gateway may be stubbed — no official public API.
 * Flow: client enters IDs + optional mail-style code → we persist profile.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const playerId = String(body.playerId || "").trim();
    const zoneId = String(body.zoneId || "").trim();
    const nickname = String(body.nickname || "").trim();
    const syncCode = String(body.syncCode || "").trim();

    if (!playerId || !zoneId) {
      return NextResponse.json(
        { error: "Укажи Player ID и Zone ID" },
        { status: 400 },
      );
    }

    // Mail-style code: 4–8 digits/letters. Without official API we accept any non-empty
    // or generate a local bind code for device pairing.
    const codeOk = !syncCode || /^[A-Za-z0-9]{4,8}$/.test(syncCode);
    if (!codeOk) {
      return NextResponse.json(
        { error: "Код синхронизации: 4–8 символов (как из почты/привязки)" },
        { status: 400 },
      );
    }

    const existing = await getPlayerProfile(playerId, zoneId);
    const profile = await savePlayerProfile({
      playerId,
      zoneId,
      nickname: nickname || existing?.nickname || "Игрок",
      syncCode: syncCode || existing?.syncCode || String(Math.floor(1000 + Math.random() * 9000)),
      syncedAt: Date.now(),
      deviceIds: existing?.deviceIds || [],
    });

    return NextResponse.json({
      ok: true,
      profile,
      stubGateway: true,
      note:
        "Официальный MLBB account gateway не публичен. Профиль сохранён локально/в Redis; код — для привязки устройств Академии.",
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "sync failed" },
      { status: 500 },
    );
  }
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const playerId = url.searchParams.get("playerId") || "";
  const zoneId = url.searchParams.get("zoneId") || "";
  if (!playerId || !zoneId) {
    return NextResponse.json({ error: "playerId и zoneId обязательны" }, { status: 400 });
  }
  const profile = await getPlayerProfile(playerId, zoneId);
  if (!profile) return NextResponse.json({ error: "Не найдено" }, { status: 404 });
  return NextResponse.json({ profile });
}
