import { NextResponse } from "next/server";
import {
  createFeedback,
  type FeedbackDevice,
  type FeedbackTopic,
} from "@/lib/feedback/store";

function hashDevice(raw: string): string {
  let h = 0;
  const s = raw.slice(0, 400);
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) >>> 0;
  }
  return `d${h.toString(16)}`;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const topic = body.topic === "bug" ? "bug" : "feature";
    const message = String(body.message || "").trim();
    if (message.length < 5) {
      return NextResponse.json(
        { error: "Сообщение слишком короткое (мин. 5 символов)" },
        { status: 400 },
      );
    }
    if (message.length > 2000) {
      return NextResponse.json(
        { error: "Сообщение слишком длинное" },
        { status: 400 },
      );
    }

    const name = String(body.name || "").trim().slice(0, 80);
    const page = String(body.page || "/").trim().slice(0, 120);
    const section = String(body.section || "").trim().slice(0, 120);
    const heroContext = String(body.heroContext || "").trim().slice(0, 200);
    const device: FeedbackDevice = body.device === "phone" ? "phone" : "pc";
    const deviceRaw = String(body.deviceId || body.fingerprint || "anon");
    const deviceHash = hashDevice(deviceRaw);

    const rec = await createFeedback({
      topic: topic as FeedbackTopic,
      name,
      message,
      page,
      section,
      heroContext,
      device,
      deviceHash,
    });

    return NextResponse.json({ ok: true, id: rec.id });
  } catch (err) {
    const e = err as Error & { retryAfterSec?: number };
    if (e.message === "rate_limited" || e.retryAfterSec) {
      return NextResponse.json(
        {
          error: `Подождите ${e.retryAfterSec ?? 60} с перед следующим сообщением`,
          retryAfterSec: e.retryAfterSec ?? 60,
        },
        { status: 429 },
      );
    }
    return NextResponse.json({ error: "Ошибка сохранения" }, { status: 500 });
  }
}
