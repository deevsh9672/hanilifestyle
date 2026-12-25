import { NextRequest, NextResponse } from "next/server";
import { queryProducts } from "@/lib/data-service";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") || "").trim();
  if (q.length < 2) {
    return NextResponse.json({ suggestions: [] });
  }
  const { products } = await queryProducts({ q, limit: 6 });
  const suggestions = products.map((p) => ({
    title: p.title,
    slug: p.slug,
    categoryName: p.categoryName,
    minPrice: p.minPrice,
    image: p.images[0]?.url || "/images/cat-women.jpg",
  }));
  return NextResponse.json({ suggestions });
}
