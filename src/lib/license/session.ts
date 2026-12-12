import { cookies } from "next/headers";
import {
  COOKIE_DEVICE,
  COOKIE_MASTER,
  COOKIE_SESSION,
} from "./constants";
import { verifyPayload } from "./crypto";
import { computeStatus, getLicense } from "./store";
import type { AccessState, SessionPayload } from "./types";

function accessFromSession(session: SessionPayload): AccessState {
  if (session.plan === "trial") {
    const rem = session.remainingSeconds ?? 0;
    if (rem <= 0) return { ok: false, reason: "expired", remainingSeconds: 0 };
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

/** Server Components / Route Handlers — live check against store when possible */
export async function getServerAccess(): Promise<AccessState> {
  const jar = await cookies();
  const masterRaw = jar.get(COOKIE_MASTER)?.value;
  if (verifyPayload<{ master?: boolean }>(masterRaw)?.master) {
    return { ok: true, master: true };
  }
  const session = verifyPayload<SessionPayload>(jar.get(COOKIE_SESSION)?.value);
  if (!session || session.v !== 1) {
    return { ok: false, reason: "none" };
  }
  const deviceCookie = jar.get(COOKIE_DEVICE)?.value;
  if (deviceCookie && session.deviceHash && deviceCookie !== session.deviceHash) {
    return { ok: false, reason: "device_mismatch" };
  }

  try {
    const rec = await getLicense(session.licenseId);
    if (!rec) {
      return accessFromSession(session);
    }
    if (rec.blocked) return { ok: false, reason: "blocked" };
    if (rec.deviceHash && rec.deviceHash !== session.deviceHash) {
      return { ok: false, reason: "device_mismatch" };
    }
    const { status } = computeStatus(rec);
    if (status === "expired") {
      return { ok: false, reason: "expired", remainingSeconds: 0 };
    }
    const live: SessionPayload = {
      ...session,
      remainingSeconds: rec.remainingSeconds,
      expiresAt: rec.expiresAt,
    };
    return accessFromSession(live);
  } catch {
    return accessFromSession(session);
  }
}
