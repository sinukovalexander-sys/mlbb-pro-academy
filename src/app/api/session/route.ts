import { NextResponse } from "next/server";
import { TELEGRAM_CONTACT_URL } from "@/lib/license/constants";
import { getLicenseBackend } from "@/lib/license/store";
import { getServerAccess } from "@/lib/license/session";

export async function GET() {
  const access = await getServerAccess();
  if (access.ok && access.master) {
    return NextResponse.json({
      ok: true,
      master: true,
      telegram: TELEGRAM_CONTACT_URL,
      backend: getLicenseBackend(),
    });
  }
  if (access.ok) {
    return NextResponse.json({
      ok: true,
      master: false,
      plan: access.session.plan,
      remainingSeconds: access.remainingSeconds,
      expiresAt: access.expiresAt,
      telegram: TELEGRAM_CONTACT_URL,
      backend: getLicenseBackend(),
    });
  }
  return NextResponse.json({
    ok: false,
    reason: access.reason,
    remainingSeconds: access.remainingSeconds ?? 0,
    telegram: TELEGRAM_CONTACT_URL,
    backend: getLicenseBackend(),
  });
}
