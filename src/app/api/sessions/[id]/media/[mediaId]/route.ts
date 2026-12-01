import { NextResponse } from "next/server";
import { deleteSessionMedia } from "@/lib/storage";

type RouteContext = { params: Promise<{ id: string; mediaId: string }> };

export async function DELETE(_request: Request, context: RouteContext) {
  const { id, mediaId } = await context.params;
  const session = await deleteSessionMedia(id, mediaId);
  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }
  return NextResponse.json({ session });
}
