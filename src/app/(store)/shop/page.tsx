import type { Metadata } from "next";
import { Suspense } from "react";
import { queryProducts } from "@/lib/data-service";
import { CatalogueView } from "@/components/product/CatalogueView";
import { ProductGridSkeleton } from "@/components/ui/Skeleton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop Family Clothing Collection",
  description:
    "Browse ethnic wear, casuals, festive outfits, and winter wear for Men, Women, and Kids from Hani Life Style in Sanganer, Jaipur.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const getStr = (k: string) => (typeof sp[k] === "string" ? sp[k] : undefined);
  const tag = getStr("tag");
  const titleMap: Record<string, string> = {
    "new-arrival": "New Arrivals",
    "best-seller": "Best Sellers",
    festive: "Festive Collection",
    wedding: "Wedding Edit",
    winter: "Winter Wear",
    offer: "Special Offers",
  };

  const data = await queryProducts({
    tag,
    sizes: getStr("sizes")?.split(",").filter(Boolean),
    colours: getStr("colours")?.split(",").filter(Boolean),
    minPrice: getStr("minPrice") ? Number(getStr("minPrice")) : undefined,
    maxPrice: getStr("maxPrice") ? Number(getStr("maxPrice")) : undefined,
    minDiscount: getStr("minDiscount") ? Number(getStr("minDiscount")) : undefined,
    sort: getStr("sort") || "newest",
    page: getStr("page") ? Number(getStr("page")) : 1,
    limit: 12,
  });

  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl p-6"><ProductGridSkeleton /></div>}>
      <CatalogueView
        title={(tag && titleMap[tag]) || "All Collections"}
        subtitle="Curated family wears for Men, Women, and Kids — straight from Sanganer, Jaipur."
        products={data.products}
        total={data.total}
        page={data.page}
        totalPages={data.totalPages}
        availableSizes={data.availableSizes}
        availableColours={data.availableColours}
        basePath="/shop"
        usingSampleFallback={data.usingSampleFallback}
      />
    </Suspense>
  );
}
