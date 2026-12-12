import { NextRequest, NextResponse } from "next/server";
import { requireMasterFromRequest } from "@/lib/license/cookieAuth";
import {
  getInvite,
  saveInvite,
  toPublicInviteView,
} from "@/lib/license/store";

/** Close (or reopen) group invite — existing members keep their sessions. */
export async function POST(req: NextRequest) {
  if (!requireMasterFromRequest(req)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  let body: { code?: string; status?: "open" | "closed" };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const code = (body.code || "").trim().toUpperCase();
  if (!code) {
    return NextResponse.json({ error: "missing_code" }, { status: 400 });
  }

  const inv = await getInvite(code);
  if (!inv) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  inv.status = body.status === "open" ? "open" : "closed";
  await saveInvite(inv);

  return NextResponse.json({ invite: toPublicInviteView(inv) });
}
