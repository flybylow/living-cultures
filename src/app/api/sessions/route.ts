import { NextResponse } from "next/server";
import { createSession, listSessions } from "@/lib/storage";

export async function GET() {
  const sessions = await listSessions();
  return NextResponse.json({ sessions });
}

export async function POST() {
  const session = await createSession();
  return NextResponse.json({ session }, { status: 201 });
}
