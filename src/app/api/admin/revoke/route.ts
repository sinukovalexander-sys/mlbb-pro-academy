import { NextRequest, NextResponse } from "next/server";
import { requireMasterFromRequest } from "@/lib/license/cookieAuth";
import {
  getLicense,
  saveLicense,
  toPublicView,
  upgradeLicenseToFull7,
} from "@/lib/license/store";

export async function POST(req: NextRequest) {
  if (!requireMasterFromRequest(req)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  let body: { code?: string; blocked?: boolean; action?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const code = (body.code || "").trim().toUpperCase();
  if (!code) {
    return NextResponse.json({ error: "missing_code" }, { status: 400 });
  }

  const rec = await getLicense(code);
  if (!rec) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  if (body.action === "upgrade7") {
    upgradeLicenseToFull7(rec);
    await saveLicense(rec);
    return NextResponse.json({ key: toPublicView(rec), upgraded: true });
  }

  rec.blocked = body.blocked !== false;
  if (rec.blocked) {
    rec.remainingSeconds = 0;
  }
  await saveLicense(rec);

  return NextResponse.json({ key: toPublicView(rec) });
}
