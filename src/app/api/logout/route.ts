import { NextResponse, type NextRequest } from "next/server";
import { studioCookieName, studioCookieSettings } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";
  const proto = request.headers.get("x-forwarded-proto") ?? "http";
  const response = NextResponse.redirect(new URL("/", `${proto}://${host}`), 303);
  response.cookies.set(studioCookieName, "", studioCookieSettings(0));
  return response;
}
