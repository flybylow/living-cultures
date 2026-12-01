import { NextResponse, type NextRequest } from "next/server";
import {
  passwordMatches,
  safeNextPath,
  signStudioCookie,
  sitePassword,
  studioCookieName,
  studioCookieSettings,
} from "@/lib/auth";

function redirectTo(request: NextRequest, path: string) {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";
  const proto = request.headers.get("x-forwarded-proto") ?? "http";
  return NextResponse.redirect(new URL(path, `${proto}://${host}`), 303);
}

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const nextPath = safeNextPath(String(form.get("next") ?? ""));
  const password = String(form.get("password") ?? "");

  if (!sitePassword() || !passwordMatches(password)) {
    const url = new URL("/enter", "http://grog.local");
    url.searchParams.set("error", "1");
    url.searchParams.set("next", nextPath);
    return redirectTo(request, `${url.pathname}${url.search}`);
  }

  const response = redirectTo(request, nextPath);
  response.cookies.set(studioCookieName, signStudioCookie(), studioCookieSettings());
  return response;
}
