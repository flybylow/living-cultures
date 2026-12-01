import { NextResponse } from "next/server";
import { addSessionMedia } from "@/lib/storage";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing file" }, { status: 400 });
  }

  const result = await addSessionMedia(id, file);
  if (!result.ok) {
    const status =
      result.code === "NOT_FOUND"
        ? 404
        : result.code === "TOO_LARGE"
          ? 413
          : 400;
    return NextResponse.json({ error: result.message }, { status });
  }

  return NextResponse.json({ session: result.session });
}
