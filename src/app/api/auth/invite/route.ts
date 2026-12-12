import { NextRequest, NextResponse } from "next/server";
import {
  generateLicenseCode,
  hashDeviceFingerprint,
} from "@/lib/license/crypto";
import {
  setDeviceCookie,
  setSessionCookie,
} from "@/lib/license/cookieAuth";
import {
  computeStatus,
  createInviteMemberSession,
  findLicenseByInviteDevice,
  getInvite,
  saveLicense,
} from "@/lib/license/store";
import type { DeviceType, SessionPayload } from "@/lib/license/types";

function sessionFromRecord(
  rec: Awaited<ReturnType<typeof findLicenseByInviteDevice>>,
  deviceHash: string,
): SessionPayload | null {
  if (!rec || !rec.activatedAt) return null;
  return {
    v: 1,
    licenseId: rec.code,
    plan: rec.plan,
    deviceHash: rec.deviceHash || deviceHash,
    remainingSeconds: rec.remainingSeconds,
    expiresAt: rec.expiresAt,
    activatedAt: rec.activatedAt,
  };
}

function attachSession(
  res: NextResponse,
  session: SessionPayload,
  deviceHash: string,
) {
  setSessionCookie(res, session);
  setDeviceCookie(res, deviceHash);
}

/** Check invite + resume existing device activation without resetting time. */
export async function POST(req: NextRequest) {
  let body: {
    action?: string;
    invite?: string;
    fingerprint?: string;
    displayName?: string;
    deviceType?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const inviteCode = (body.invite || "").trim().toUpperCase();
  const fingerprint = (body.fingerprint || "").trim();
  const action = body.action || "check";

  if (!inviteCode || !fingerprint) {
    return NextResponse.json({ error: "missing_fields" }, { status: 400 });
  }

  const invite = await getInvite(inviteCode);
  if (!invite) {
    return NextResponse.json({ error: "invite_not_found" }, { status: 404 });
  }

  const deviceHash = hashDeviceFingerprint(fingerprint);
  const existing = await findLicenseByInviteDevice(inviteCode, deviceHash);

  // Returning member: resume with current remaining time (even if invite closed)
  if (existing && existing.deviceHash === deviceHash) {
    if (existing.blocked) {
      return NextResponse.json({ error: "blocked" }, { status: 403 });
    }
    const { status } = computeStatus(existing);
    if (status === "expired") {
      const res = NextResponse.json({
        ok: false,
        reason: "expired",
        remainingSeconds: 0,
        returning: true,
      });
      return res;
    }

    existing.lastHeartbeatAt = Date.now();
    await saveLicense(existing);
    const session = sessionFromRecord(existing, deviceHash)!;
    const res = NextResponse.json({
      ok: true,
      returning: true,
      plan: session.plan,
      remainingSeconds: session.remainingSeconds,
      expiresAt: session.expiresAt,
      displayName: existing.displayName || existing.friendName,
      inviteName: invite.name,
    });
    attachSession(res, session, deviceHash);
    return res;
  }

  // New device — invite must be open and under limit
  if (invite.status === "closed") {
    return NextResponse.json(
      { error: "invite_closed", message: "Приём новых участников остановлен" },
      { status: 403 },
    );
  }
  if (invite.limit != null && invite.activations >= invite.limit) {
    return NextResponse.json(
      {
        error: "invite_limit",
        message: "Лимит активаций по этой ссылке исчерпан",
      },
      { status: 403 },
    );
  }

  if (action === "check") {
    return NextResponse.json({
      ok: true,
      needsName: true,
      inviteName: invite.name,
      inviteCode: invite.code,
    });
  }

  if (action !== "activate") {
    return NextResponse.json({ error: "invalid_action" }, { status: 400 });
  }

  const displayName = (body.displayName || "").trim();
  if (!displayName) {
    return NextResponse.json({ error: "missing_name" }, { status: 400 });
  }

  const deviceType: DeviceType =
    body.deviceType === "phone" || body.deviceType === "pc"
      ? body.deviceType
      : "pc";

  // Re-check limit under race (best-effort)
  const fresh = await getInvite(inviteCode);
  if (!fresh || fresh.status === "closed") {
    return NextResponse.json({ error: "invite_closed" }, { status: 403 });
  }
  if (fresh.limit != null && fresh.activations >= fresh.limit) {
    return NextResponse.json({ error: "invite_limit" }, { status: 403 });
  }

  const personalCode = generateLicenseCode();
  const rec = await createInviteMemberSession({
    personalCode,
    invite: fresh,
    displayName,
    deviceHash,
    deviceType,
  });

  const session = sessionFromRecord(rec, deviceHash)!;
  const res = NextResponse.json({
    ok: true,
    returning: false,
    plan: session.plan,
    remainingSeconds: session.remainingSeconds,
    expiresAt: session.expiresAt,
    displayName: rec.displayName,
    inviteName: fresh.name,
  });
  attachSession(res, session, deviceHash);
  return res;
}
