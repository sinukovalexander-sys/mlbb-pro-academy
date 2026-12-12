import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  COOKIE_MASTER,
  MASTER_ADMIN_KEY,
  MASTER_COOKIE_MAX_AGE,
} from "@/lib/license/constants";
import { signPayload } from "@/lib/license/crypto";
import {
  accessFromCookies,
  isMasterFromRequest,
} from "@/lib/license/cookieAuth";

function isAsset(pathname: string): boolean {
  return (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/icons") ||
    pathname.startsWith("/images") ||
    Boolean(
      pathname.match(
        /\.(png|jpg|jpeg|gif|svg|webp|ico|css|js|map|txt|xml|webmanifest)$/i,
      ),
    )
  );
}

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  const masterParam = searchParams.get("master");
  if (masterParam !== null) {
    const url = request.nextUrl.clone();
    url.searchParams.delete("master");
    if (masterParam === MASTER_ADMIN_KEY) {
      // Always land on admin after master login (not home /meta /etc.)
      url.pathname = "/admin";
      url.search = "";
      url.hash = "";
      const res = NextResponse.redirect(url);
      res.cookies.set(COOKIE_MASTER, signPayload({ master: true, v: 1 }), {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: MASTER_COOKIE_MAX_AGE,
      });
      return res;
    }
    // Wrong key — strip param, stay on current path
    return NextResponse.redirect(url);
  }

  if (isAsset(pathname)) {
    return NextResponse.next();
  }

  if (
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/heartbeat") ||
    pathname.startsWith("/api/session") ||
    pathname === "/api/feedback"
  ) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/admin")) {
    if (!isMasterFromRequest(request)) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin")) {
    if (!isMasterFromRequest(request)) {
      const home = request.nextUrl.clone();
      home.pathname = "/";
      home.search = "";
      return NextResponse.redirect(home);
    }
    return NextResponse.next();
  }

  if (searchParams.has("key") || searchParams.has("invite")) {
    return NextResponse.next();
  }

  const access = accessFromCookies(request);
  const requestHeaders = new Headers(request.headers);
  if (access.ok) {
    requestHeaders.set("x-wga-access", access.master ? "master" : "licensed");
  } else {
    requestHeaders.set("x-wga-access", access.reason);
  }

  if (pathname.startsWith("/api/content")) {
    if (!access.ok) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|css|js|map|txt|xml|webmanifest)$).*)",
  ],
};
