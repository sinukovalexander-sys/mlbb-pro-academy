import { NextRequest, NextResponse } from "next/server";
import {
  generateInviteCode,
  generateLicenseCode,
} from "@/lib/license/crypto";
import type { LicensePlan } from "@/lib/license/public";
import { requireMasterFromRequest } from "@/lib/license/cookieAuth";
import {
  createInviteCampaign,
  createLicense,
  getLicenseBackend,
  listInvites,
  listLicenses,
  toLiveParticipant,
  toPublicInviteView,
  toPublicView,
} from "@/lib/license/store";

const PLANS: LicensePlan[] = ["trial", "full7", "full30"];

export async function GET(req: NextRequest) {
  if (!requireMasterFromRequest(req)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const [licenses, invites] = await Promise.all([
    listLicenses(),
    listInvites(),
  ]);

  const inviteNameByCode = new Map(
    invites.map((i) => [i.code.toUpperCase(), i.name]),
  );

  licenses.sort((a, b) => b.createdAt - a.createdAt);
  invites.sort((a, b) => b.createdAt - a.createdAt);

  const oneTimeKeys = licenses
    .filter((l) => l.source !== "invite" && !l.inviteCode)
    .map(toPublicView);

  const participants = licenses
    .map((l) => toLiveParticipant(l, inviteNameByCode))
    .filter(Boolean)
    .sort((a, b) => {
      if (a!.online !== b!.online) return a!.online ? -1 : 1;
      return (b!.activatedAt ?? 0) - (a!.activatedAt ?? 0);
    });

  return NextResponse.json({
    backend: getLicenseBackend(),
    keys: oneTimeKeys,
    invites: invites.map(toPublicInviteView),
    participants,
    serverTime: Date.now(),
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
    limit?: number | string | null;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  // Group invite campaign
  if (body.plan === "group") {
    let limit: number | null = null;
    if (body.limit !== undefined && body.limit !== null && body.limit !== "") {
      const n = Number(body.limit);
      if (!Number.isFinite(n) || n < 1 || !Number.isInteger(n)) {
        return NextResponse.json({ error: "invalid_limit" }, { status: 400 });
      }
      limit = n;
    }

    const code = generateInviteCode();
    const inv = await createInviteCampaign({
      code,
      name: body.friendName || "Основная группа TG",
      limit,
    });

    return NextResponse.json({
      backend: getLicenseBackend(),
      type: "invite",
      invite: toPublicInviteView(inv),
      key: toPublicInviteView(inv), // admin form expects .key.link
    });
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
    type: "key",
    key: toPublicView(rec),
  });
}
