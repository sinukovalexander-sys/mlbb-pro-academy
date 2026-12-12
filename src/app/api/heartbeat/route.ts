import { NextRequest, NextResponse } from "next/server";
import { HEARTBEAT_SECONDS } from "@/lib/license/constants";
import {
  getLicense,
  saveLicense,
  computeStatus,
} from "@/lib/license/store";
import {
  clearSessionCookies,
  isMasterFromRequest,
  readSessionFromRequest,
  setSessionCookie,
} from "@/lib/license/cookieAuth";
import type { SessionPayload } from "@/lib/license/types";

export async function POST(req: NextRequest) {
  if (isMasterFromRequest(req)) {
    return NextResponse.json({ ok: true, master: true, remainingSeconds: null });
  }

  const session = readSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: "no_session" }, { status: 401 });
  }

  // Only trial uses clean active time
  if (session.plan !== "trial") {
    if (session.expiresAt && Date.now() > session.expiresAt) {
      const res = NextResponse.json({ ok: false, reason: "expired" }, { status: 403 });
      clearSessionCookies(res);
      return res;
    }
    const fullRec = await getLicense(session.licenseId);
    if (fullRec) {
      if (fullRec.blocked) {
        const res = NextResponse.json({ ok: false, reason: "blocked" }, { status: 403 });
        clearSessionCookies(res);
        return res;
      }
      fullRec.lastHeartbeatAt = Date.now();
      await saveLicense(fullRec);
    }
    return NextResponse.json({
      ok: true,
      remainingSeconds: null,
      expiresAt: session.expiresAt,
    });
  }

  const rec = await getLicense(session.licenseId);
  let remaining = session.remainingSeconds ?? 0;

  if (rec) {
    if (rec.blocked) {
      const res = NextResponse.json({ ok: false, reason: "blocked" }, { status: 403 });
      clearSessionCookies(res);
      return res;
    }
    remaining = rec.remainingSeconds ?? 0;
    remaining = Math.max(0, remaining - HEARTBEAT_SECONDS);
    rec.remainingSeconds = remaining;
    rec.lastHeartbeatAt = Date.now();
    await saveLicense(rec);
    const { status } = computeStatus(rec);
    if (status === "expired") {
      const res = NextResponse.json({
        ok: false,
        reason: "expired",
        remainingSeconds: 0,
      });
      clearSessionCookies(res);
      return res;
    }
  } else {
    remaining = Math.max(0, remaining - HEARTBEAT_SECONDS);
  }

  const nextSession: SessionPayload = {
    ...session,
    remainingSeconds: remaining,
  };

  if (remaining <= 0) {
    const res = NextResponse.json({
      ok: false,
      reason: "expired",
      remainingSeconds: 0,
    });
    clearSessionCookies(res);
    return res;
  }

  const res = NextResponse.json({
    ok: true,
    remainingSeconds: remaining,
  });
  setSessionCookie(res, nextSession);
  return res;
}
