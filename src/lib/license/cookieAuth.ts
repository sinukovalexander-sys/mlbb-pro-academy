import type { NextRequest, NextResponse } from "next/server";
import {
  COOKIE_DEVICE,
  COOKIE_MASTER,
  COOKIE_SESSION,
  MASTER_COOKIE_MAX_AGE,
  SESSION_COOKIE_MAX_AGE,
} from "./constants";
import { signPayload, verifyPayload } from "./crypto";
import type { AccessState, SessionPayload } from "./types";

const cookieBase = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

export function setMasterCookie(res: NextResponse): void {
  res.cookies.set(COOKIE_MASTER, signPayload({ master: true, v: 1 }), {
    ...cookieBase,
    maxAge: MASTER_COOKIE_MAX_AGE,
  });
}

export function setSessionCookie(
  res: NextResponse,
  session: SessionPayload,
): void {
  res.cookies.set(COOKIE_SESSION, signPayload(session), {
    ...cookieBase,
    maxAge: SESSION_COOKIE_MAX_AGE,
  });
}

export function setDeviceCookie(res: NextResponse, deviceHash: string): void {
  res.cookies.set(COOKIE_DEVICE, deviceHash, {
    ...cookieBase,
    maxAge: MASTER_COOKIE_MAX_AGE,
  });
}

export function clearSessionCookies(res: NextResponse): void {
  res.cookies.set(COOKIE_SESSION, "", { ...cookieBase, maxAge: 0 });
}

export function isMasterFromRequest(req: NextRequest): boolean {
  const raw = req.cookies.get(COOKIE_MASTER)?.value;
  const payload = verifyPayload<{ master?: boolean }>(raw);
  return Boolean(payload?.master);
}

export function readSessionFromRequest(
  req: NextRequest,
): SessionPayload | null {
  return verifyPayload<SessionPayload>(req.cookies.get(COOKIE_SESSION)?.value);
}

export function accessFromCookies(req: NextRequest): AccessState {
  if (isMasterFromRequest(req)) {
    return { ok: true, master: true };
  }
  const session = readSessionFromRequest(req);
  if (!session || session.v !== 1) {
    return { ok: false, reason: "none" };
  }
  const deviceCookie = req.cookies.get(COOKIE_DEVICE)?.value;
  if (deviceCookie && session.deviceHash && deviceCookie !== session.deviceHash) {
    return { ok: false, reason: "device_mismatch" };
  }
  if (session.plan === "trial") {
    const rem = session.remainingSeconds ?? 0;
    if (rem <= 0) {
      return { ok: false, reason: "expired", remainingSeconds: 0 };
    }
    return {
      ok: true,
      master: false,
      session,
      remainingSeconds: rem,
      expiresAt: null,
    };
  }
  if (session.expiresAt && Date.now() > session.expiresAt) {
    return { ok: false, reason: "expired" };
  }
  return {
    ok: true,
    master: false,
    session,
    remainingSeconds: null,
    expiresAt: session.expiresAt,
  };
}

export function requireMasterFromRequest(req: NextRequest): boolean {
  return isMasterFromRequest(req);
}
