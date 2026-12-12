import { NextResponse } from "next/server";
import {
  deleteFeedback,
  getFeedbackBackend,
  listFeedback,
  markFeedbackRead,
} from "@/lib/feedback/store";

export async function GET() {
  const items = await listFeedback();
  const unread = items.filter((i) => !i.read).length;
  return NextResponse.json({
    items,
    unread,
    backend: getFeedbackBackend(),
    serverTime: Date.now(),
  });
}

export async function PATCH(req: Request) {
  const body = (await req.json()) as { id?: string; read?: boolean };
  const id = String(body.id || "").trim();
  if (!id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }
  const rec = await markFeedbackRead(id, body.read !== false);
  if (!rec) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, item: rec });
}

export async function DELETE(req: Request) {
  const body = (await req.json()) as { id?: string };
  const id = String(body.id || "").trim();
  if (!id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }
  const ok = await deleteFeedback(id);
  if (!ok) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
