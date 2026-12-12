import { NextRequest, NextResponse } from "next/server";
import { generateLicenseCode } from "@/lib/license/crypto";
import type { LicensePlan } from "@/lib/license/public";
import { requireMasterFromRequest } from "@/lib/license/cookieAuth";
import {
  createLicense,
  getLicenseBackend,
  listLicenses,
  toPublicView,
} from "@/lib/license/store";

const PLANS: LicensePlan[] = ["trial", "full7", "full30"];

export async function GET(req: NextRequest) {
  if (!requireMasterFromRequest(req)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const list = await listLicenses();
  list.sort((a, b) => b.createdAt - a.createdAt);
  return NextResponse.json({
    backend: getLicenseBackend(),
    keys: list.map(toPublicView),
  });
}

export async function POST(req: NextRequest) {
  if (!requireMasterFromRequest(req)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  let body: {
    plan?: string;
    friendName?: string;
    comment?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const plan = body.plan as LicensePlan;
  if (!PLANS.includes(plan)) {
    return NextResponse.json({ error: "invalid_plan" }, { status: 400 });
  }

  const code = generateLicenseCode();
  const rec = await createLicense({
    code,
    plan,
    friendName: body.friendName || "Друг",
    comment: body.comment || "",
  });

  return NextResponse.json({
    backend: getLicenseBackend(),
    key: toPublicView(rec),
  });
}
