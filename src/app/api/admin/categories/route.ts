import { NextRequest, NextResponse } from "next/server";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { Category } from "@/models/Category";

function assertOwner(role: string) {
  return role === "OWNER";
}

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!assertOwner(admin.role)) return NextResponse.json({ error: "Owner access required" }, { status: 403 });
  if (!isMongoConfigured()) return NextResponse.json({ categories: [] });
  await connectDB();
  const categories = await Category.find().sort({ sortOrder: 1 }).lean();
  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!assertOwner(admin.role)) return NextResponse.json({ error: "Owner access required" }, { status: 403 });
  const body = await req.json().catch(() => null);
  if (!body?.name) return NextResponse.json({ error: "Category name required" }, { status: 400 });
  await connectDB();
  const doc = await Category.create({
    name: body.name.trim(),
    slug: body.slug ? slugify(body.slug) : slugify(body.name),
    parentSlug: body.parentSlug || null,
    gender: body.gender || "UNISEX",
    description: body.description || "",
    sortOrder: Number(body.sortOrder || 0),
    isActive: body.isActive !== false,
  });
  return NextResponse.json({ ok: true, category: doc }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!assertOwner(admin.role)) return NextResponse.json({ error: "Owner access required" }, { status: 403 });
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
  await connectDB();
  await Category.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}
