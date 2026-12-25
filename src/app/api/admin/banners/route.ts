import { NextRequest, NextResponse } from "next/server";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { Banner } from "@/models/Banner";

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (admin.role !== "OWNER") return NextResponse.json({ error: "Owner access required" }, { status: 403 });
  if (!isMongoConfigured()) return NextResponse.json({ banners: [] });
  await connectDB();
  const banners = await Banner.find().sort({ sortOrder: 1 }).lean();
  return NextResponse.json({ banners });
}

export async function POST(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (admin.role !== "OWNER") return NextResponse.json({ error: "Owner access required" }, { status: 403 });
  const body = await req.json().catch(() => null);
  if (!body?.title || !body?.desktopImageUrl) {
    return NextResponse.json({ error: "Title and image URL are required" }, { status: 400 });
  }
  await connectDB();
  const doc = await Banner.create({
    title: body.title.trim(),
    subtitle: body.subtitle || "",
    badge: body.badge || "",
    ctaText: body.ctaText || "Shop Now",
    ctaLink: body.ctaLink || "/shop",
    desktopImage: { url: body.desktopImageUrl, publicId: body.publicId || "" },
    placement: body.placement || "HERO",
    sortOrder: Number(body.sortOrder || 0),
    isActive: body.isActive !== false,
  });
  return NextResponse.json({ ok: true, banner: doc }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (admin.role !== "OWNER") return NextResponse.json({ error: "Owner access required" }, { status: 403 });
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
  await connectDB();
  await Banner.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}
