import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { Media } from "@/models/Media";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB

export async function POST(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "MONGODB_URI is not configured." },
      { status: 503 }
    );
  }

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Please select an image file." }, { status: 400 });
  }
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Supported formats: JPG, PNG, WebP, GIF, AVIF." },
      { status: 400 }
    );
  }
  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "Image must be under 4 MB." },
      { status: 400 }
    );
  }

  const folder = String(form.get("folder") || "products").slice(0, 40);
  const buffer = Buffer.from(await file.arrayBuffer());

  await connectDB();
  const doc = await Media.create({
    filename: file.name || "upload.jpg",
    mimeType: file.type,
    size: file.size,
    folder,
    data: buffer,
    uploadedBy: admin.email || admin.name,
  });

  const id = String(doc._id);
  return NextResponse.json({
    ok: true,
    id,
    url: `/api/media/${id}`,
    publicId: id,
    storage: "mongodb",
  });
}

export async function DELETE(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = req.nextUrl.searchParams.get("id") || "";
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid media ID" }, { status: 400 });
  }

  await connectDB();
  await Media.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}
