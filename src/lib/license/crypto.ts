import { createHmac, randomBytes, timingSafeEqual } from "crypto";
import { SESSION_SECRET } from "./constants";

function b64url(buf: Buffer | string): string {
  const b = typeof buf === "string" ? Buffer.from(buf, "utf8") : buf;
  return b
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function fromB64url(s: string): Buffer {
  const pad = s.length % 4 === 0 ? "" : "=".repeat(4 - (s.length % 4));
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + pad;
  return Buffer.from(b64, "base64");
}

export function signPayload(payload: unknown): string {
  const body = b64url(JSON.stringify(payload));
  const sig = createHmac("sha256", SESSION_SECRET).update(body).digest();
  return `${body}.${b64url(sig)}`;
}

export function verifyPayload<T>(token: string | undefined | null): T | null {
  if (!token || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = createHmac("sha256", SESSION_SECRET).update(body).digest();
  let got: Buffer;
  try {
    got = fromB64url(sig);
  } catch {
    return null;
  }
  if (got.length !== expected.length || !timingSafeEqual(got, expected)) {
    return null;
  }
  try {
    return JSON.parse(fromB64url(body).toString("utf8")) as T;
  } catch {
    return null;
  }
}

export function generateLicenseCode(): string {
  return `WGA_${randomBytes(12).toString("hex").toUpperCase()}`;
}

export function generateInviteCode(): string {
  return `GROUP_${randomBytes(10).toString("hex").toUpperCase()}`;
}

export function hashDeviceFingerprint(raw: string): string {
  return createHmac("sha256", SESSION_SECRET)
    .update(`device:${raw}`)
    .digest("hex")
    .slice(0, 32);
}
