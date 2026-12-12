import { NextRequest, NextResponse } from "next/server";
import { requireMasterFromRequest } from "@/lib/license/cookieAuth";
import {
  blockSubscription,
  bindSubscriptionIdentity,
  createSubscription,
  listSubscriptions,
  resetSubscriptionDevices,
  type SubDuration,
  type SubPlan,
} from "@/lib/subscriptions/store";

export async function GET(req: NextRequest) {
  if (!requireMasterFromRequest(req)) {
    return NextResponse.json({ error: "Нет доступа" }, { status: 403 });
  }
  const items = await listSubscriptions();
  const active = items.filter(
    (s) => !s.blocked && (s.expiresAt == null || s.expiresAt > Date.now()),
  );
  return NextResponse.json({
    items,
    active,
    plans: [
      { id: "base", label: "База" },
      { id: "pro100", label: "PRO: До 100 звёзд" },
    ],
    durations: [
      { id: "7", label: "7 дней" },
      { id: "30", label: "30 дней" },
      { id: "90", label: "90 дней" },
      { id: "forever", label: "Навсегда" },
    ],
  });
}

export async function POST(req: NextRequest) {
  if (!requireMasterFromRequest(req)) {
    return NextResponse.json({ error: "Нет доступа" }, { status: 403 });
  }
  const body = await req.json().catch(() => ({}));
  const action = String(body.action || "create");

  if (action === "reset-devices") {
    const rec = await resetSubscriptionDevices(String(body.code || ""));
    if (!rec) return NextResponse.json({ error: "Не найдено" }, { status: 404 });
    return NextResponse.json({ ok: true, item: rec });
  }
  if (action === "bind") {
    const rec = await bindSubscriptionIdentity(String(body.code || ""), {
      playerId: body.playerId,
      zoneId: body.zoneId,
      nickname: body.nickname,
    });
    if (!rec) return NextResponse.json({ error: "Не найдено" }, { status: 404 });
    return NextResponse.json({ ok: true, item: rec });
  }
  if (action === "block") {
    const rec = await blockSubscription(
      String(body.code || ""),
      Boolean(body.blocked),
    );
    if (!rec) return NextResponse.json({ error: "Не найдено" }, { status: 404 });
    return NextResponse.json({ ok: true, item: rec });
  }

  const plan = (body.plan === "pro100" ? "pro100" : "base") as SubPlan;
  const duration = (
    ["7", "30", "90", "forever"].includes(body.duration) ? body.duration : "30"
  ) as SubDuration;
  const item = await createSubscription({
    plan,
    duration,
    label: body.label,
    playerId: body.playerId,
    zoneId: body.zoneId,
    nickname: body.nickname,
    comment: body.comment,
  });
  return NextResponse.json({ ok: true, item });
}
