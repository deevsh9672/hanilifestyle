import { NextRequest, NextResponse } from "next/server";
import { getProductBySlug, queryProducts } from "@/lib/data-service";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { Review } from "@/models/Review";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  let reviews: Array<{
    _id: string;
    userName: string;
    rating: number;
    title: string;
    comment: string;
    createdAt: string;
    isVerifiedPurchase: boolean;
  }> = [];

  if (isMongoConfigured() && !product._id.startsWith("sample-")) {
    try {
      await connectDB();
      const docs = await Review.find({ product: product._id, status: "APPROVED" })
        .sort({ createdAt: -1 })
        .limit(20)
        .lean();
      reviews = docs.map((r) => ({
        _id: String(r._id),
        userName: r.userName,
        rating: r.rating,
        title: r.title || "",
        comment: r.comment,
        createdAt: r.createdAt.toISOString(),
        isVerifiedPurchase: r.isVerifiedPurchase,
      }));
    } catch {
      reviews = [];
    }
  }

  const { products: similarRaw } = await queryProducts({
    category: product.categorySlug,
    limit: 5,
  });
  const similar = similarRaw.filter((p) => p.slug !== product.slug).slice(0, 4);

  return NextResponse.json({ product, reviews, similar });
}
