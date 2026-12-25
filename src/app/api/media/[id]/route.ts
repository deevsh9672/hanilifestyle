import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { Media } from "@/models/Media";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid media ID" }, { status: 400 });
  }
  if (!isMongoConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  await connectDB();
  const doc = await Media.findById(id).select("mimeType data size").lean();
  if (!doc || !doc.data) {
    return NextResponse.json({ error: "Image not found" }, { status: 404 });
  }

  const buffer = Buffer.isBuffer(doc.data)
    ? doc.data
    : Buffer.from((doc.data as { buffer?: Uint8Array }).buffer ?? (doc.data as Uint8Array));

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": String(doc.mimeType),
      "Content-Length": String(buffer.byteLength),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
