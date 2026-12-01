import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { safeNextPath, studioCookieName, verifyStudioCookie } from "@/lib/auth";

function isProtected(pathname: string): boolean {
  return (
    pathname === "/timeline" ||
    pathname.startsWith("/timeline/") ||
    pathname === "/calendar" ||
    pathname.startsWith("/calendar/") ||
    pathname === "/session" ||
    pathname.startsWith("/session/") ||
    pathname === "/api/sessions" ||
    pathname.startsWith("/api/sessions/")
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (!isProtected(pathname)) return NextResponse.next();

  if (verifyStudioCookie(request.cookies.get(studioCookieName)?.value)) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const enter = request.nextUrl.clone();
  enter.pathname = "/enter";
  enter.search = "";
  enter.searchParams.set("next", safeNextPath(pathname + request.nextUrl.search));
  return NextResponse.redirect(enter);
}

export const config = {
  matcher: [
    "/timeline",
    "/timeline/:path*",
    "/calendar",
    "/calendar/:path*",
    "/session/:path*",
    "/api/sessions",
    "/api/sessions/:path*",
  ],
};
