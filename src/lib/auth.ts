import { createHmac, timingSafeEqual } from "node:crypto";

export const studioCookieName = "grog_studio";

const PAYLOAD = "studio";

export function sitePassword(): string | undefined {
  const value = process.env.SITE_PASSWORD?.trim();
  return value ? value : undefined;
}

export function passwordMatches(input: string): boolean {
  const expected = sitePassword();
  if (!expected) return false;
  const actual = Buffer.from(input);
  const wanted = Buffer.from(expected);
  if (actual.length !== wanted.length) {
    timingSafeEqual(wanted, wanted);
    return false;
  }
  return timingSafeEqual(actual, wanted);
}

export function signStudioCookie(): string {
  const secret = sitePassword();
  if (!secret) throw new Error("SITE_PASSWORD is not set");
  const signature = createHmac("sha256", secret).update(PAYLOAD).digest("hex");
  return `${PAYLOAD}.${signature}`;
}

export function verifyStudioCookie(token: string | undefined): boolean {
  const secret = sitePassword();
  if (!secret || !token) return false;
  const expected = createHmac("sha256", secret).update(PAYLOAD).digest("hex");
  const [payload, signature] = token.split(".");
  if (payload !== PAYLOAD || !signature || signature.length !== expected.length) {
    return false;
  }
  return timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}

export function studioCookieSettings(maxAge = 60 * 60 * 24 * 30) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

/** Only send people back to logbook paths. */
export function safeNextPath(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/timeline";
  let url: URL;
  try {
    url = new URL(value, "http://grog.local");
  } catch {
    return "/timeline";
  }
  if (url.origin !== "http://grog.local") return "/timeline";
  if (!/^\/(timeline|calendar|session)(\/|$)/.test(url.pathname)) return "/timeline";
  return `${url.pathname}${url.search}`;
}
