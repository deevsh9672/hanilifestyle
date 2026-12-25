import { NextRequest, NextResponse } from "next/server";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { productInputSchema } from "@/lib/validation";
import { Product } from "@/models/Product";

export async function GET(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isMongoConfigured()) return NextResponse.json({ products: [] });

  await connectDB();
  const q = (req.nextUrl.searchParams.get("q") || "").trim();
  const filter = q ? { title: { $regex: q, $options: "i" } } : {};
  const products = await Product.find(filter).sort({ createdAt: -1 }).limit(100).lean();
  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = productInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid product data" },
      { status: 400 }
    );
  }

  await connectDB();
  const data = parsed.data;
  const slug = data.slug ? slugify(data.slug) : `${slugify(data.title)}-${Date.now().toString(36).slice(-4)}`;

  try {
    const product = await Product.create({
      ...data,
      slug,
      ratingAvg: 0,
      ratingCount: 0,
      soldCount: 0,
    });
    return NextResponse.json({ ok: true, product }, { status: 201 });
  } catch (err: unknown) {
    if ((err as { code?: number })?.code === 11000) {
      return NextResponse.json({ error: "Duplicate product slug or variant SKU." }, { status: 409 });
    }
    return NextResponse.json({ error: "Could not create product" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const id = body?._id;
  if (!id) return NextResponse.json({ error: "Product ID required" }, { status: 400 });

  await connectDB();
  const product = await Product.findById(id);
  if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });

  const fields = [
    "title",
    "shortDescription",
    "description",
    "categorySlug",
    "categoryName",
    "subCategorySlug",
    "subCategoryName",
    "gender",
    "fabric",
    "careInstructions",
    "fit",
    "occasion",
    "sizeGuideType",
    "collectionTags",
    "images",
    "variants",
    "isSample",
    "isFeatured",
    "isActive",
  ];
  for (const f of fields) {
    if (body[f] !== undefined) product.set(f, body[f]);
  }
  await product.save(); // triggers pre-save denormalization
  return NextResponse.json({ ok: true, product });
}

export async function DELETE(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Product ID required" }, { status: 400 });
  await connectDB();
  await Product.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}
