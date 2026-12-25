import { NextRequest, NextResponse } from "next/server";
import { queryProducts } from "@/lib/data-service";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const sizes = sp.get("sizes") ? sp.get("sizes")!.split(",").filter(Boolean) : undefined;
  const colours = sp.get("colours") ? sp.get("colours")!.split(",").filter(Boolean) : undefined;

  const result = await queryProducts({
    category: sp.get("category") || undefined,
    tag: sp.get("tag") || undefined,
    q: sp.get("q") || undefined,
    sizes,
    colours,
    minPrice: sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined,
    maxPrice: sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined,
    minDiscount: sp.get("minDiscount") ? Number(sp.get("minDiscount")) : undefined,
    sort: sp.get("sort") || "newest",
    page: sp.get("page") ? Number(sp.get("page")) : 1,
    limit: sp.get("limit") ? Number(sp.get("limit")) : 12,
  });

  return NextResponse.json(result);
}
