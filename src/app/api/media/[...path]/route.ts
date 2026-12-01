import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { studioCookieName, verifyStudioCookie } from "@/lib/auth";
import { getSession, readMediaFile } from "@/lib/storage";

type RouteContext = { params: Promise<{ path: string[] }> };

function notFound() {
  return NextResponse.json({ error: "Not found" }, { status: 404 });
}

export async function GET(_request: Request, context: RouteContext) {
  const segments = (await context.params).path;
  if (segments.length !== 3 || segments[0] !== "sessions") {
    return NextResponse.json({ error: "Invalid media path" }, { status: 400 });
  }

  const [, sessionId, filename] = segments;
  if (
    sessionId.includes("/") ||
    sessionId.includes("\\") ||
    sessionId.includes("..") ||
    filename.includes("/") ||
    filename.includes("\\") ||
    filename.includes("..")
  ) {
    return notFound();
  }

  const session = await getSession(sessionId);
  const listed = session?.media.some((item) => item.filename === filename);
  if (!session || !listed) return notFound();

  if (session.visibility !== "public") {
    const token = (await cookies()).get(studioCookieName)?.value;
    if (!verifyStudioCookie(token)) return notFound();
  }

  const result = await readMediaFile(sessionId, filename);
  if (!result) return notFound();

  return new NextResponse(new Uint8Array(result.buffer), {
    headers: {
      "Content-Type": result.contentType,
      "Cache-Control":
        session.visibility === "public"
          ? "public, max-age=3600"
          : "private, no-store",
    },
  });
}
