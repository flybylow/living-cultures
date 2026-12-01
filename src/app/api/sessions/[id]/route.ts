import { NextResponse } from "next/server";
import { deleteSession, getSession, updateSession } from "@/lib/storage";
import type { SessionUpdateInput } from "@/lib/types";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const session = await getSession(id);
  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }
  return NextResponse.json({ session });
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const body = (await request.json()) as SessionUpdateInput;
  if (
    body.visibility !== undefined &&
    body.visibility !== "public" &&
    body.visibility !== "private"
  ) {
    return NextResponse.json({ error: "Invalid visibility" }, { status: 400 });
  }
  const session = await updateSession(id, body);
  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }
  return NextResponse.json({ session });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const deleted = await deleteSession(id);
  if (!deleted) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
