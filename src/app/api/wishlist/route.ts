import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth";
import { serializeProduct } from "@/lib/data-service";
import { Wishlist } from "@/models/Wishlist";
import { Product } from "@/models/Product";

const toggleSchema = z.object({ productId: z.string().min(1) });

export async function GET() {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isMongoConfigured()) return NextResponse.json({ productIds: [], products: [] });

  await connectDB();
  const doc = await Wishlist.findOne({ user: session.sub }).lean();
  const ids = (doc?.products || []).map((id: unknown) => String(id));
  const products = ids.length
    ? await Product.find({ _id: { $in: ids }, isActive: true }).lean()
    : [];

  return NextResponse.json({
    productIds: ids,
    products: products.map((p) => serializeProduct(p as unknown as Record<string, unknown>)),
  });
}

export async function POST(req: NextRequest) {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: "Please sign in to save wishlist items." }, { status: 401 });
  if (!isMongoConfigured()) {
    return NextResponse.json({ error: "Database not configured yet." }, { status: 503 });
  }
  const body = await req.json().catch(() => null);
  const parsed = toggleSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid productId" }, { status: 400 });

  await connectDB();
  let wl = await Wishlist.findOne({ user: session.sub });
  if (!wl) wl = new Wishlist({ user: session.sub, products: [] });

  const idx = wl.products.findIndex((id: unknown) => String(id) === parsed.data.productId);
  let added = false;
  if (idx >= 0) {
    wl.products.splice(idx, 1);
  } else {
    wl.products.push(parsed.data.productId);
    added = true;
  }
  await wl.save();

  return NextResponse.json({
    ok: true,
    added,
    productIds: wl.products.map((id: unknown) => String(id)),
  });
}
