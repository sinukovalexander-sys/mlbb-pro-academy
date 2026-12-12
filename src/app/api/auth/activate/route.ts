import { NextRequest, NextResponse } from "next/server";
import { hashDeviceFingerprint } from "@/lib/license/crypto";
import {
  activateOnDevice,
  getLicense,
  saveLicense,
} from "@/lib/license/store";
import {
  setDeviceCookie,
  setSessionCookie,
} from "@/lib/license/cookieAuth";
import type { SessionPayload } from "@/lib/license/types";

export async function POST(req: NextRequest) {
  let body: { key?: string; fingerprint?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const key = (body.key || "").trim().toUpperCase();
  const fingerprint = (body.fingerprint || "").trim();
  if (!key || !fingerprint) {
    return NextResponse.json({ error: "missing_fields" }, { status: 400 });
  }

  const rec = await getLicense(key);
  if (!rec) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const deviceHash = hashDeviceFingerprint(fingerprint);
  const result = activateOnDevice(rec, deviceHash);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.reason },
      { status: result.reason === "device_mismatch" ? 403 : 403 },
    );
  }

  await saveLicense(result.record);
  const session: SessionPayload = {
    v: 1,
    licenseId: result.record.code,
    plan: result.record.plan,
    deviceHash,
    remainingSeconds: result.record.remainingSeconds,
    expiresAt: result.record.expiresAt,
    activatedAt: result.record.activatedAt ?? Date.now(),
  };

  const res = NextResponse.json({
    ok: true,
    plan: session.plan,
    remainingSeconds: session.remainingSeconds,
    expiresAt: session.expiresAt,
  });
  setSessionCookie(res, session);
  setDeviceCookie(res, deviceHash);
  return res;
}
