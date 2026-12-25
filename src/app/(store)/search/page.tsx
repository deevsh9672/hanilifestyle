import type { Metadata } from "next";
import { Suspense } from "react";
import { queryProducts } from "@/lib/data-service";
import { CatalogueView } from "@/components/product/CatalogueView";
import { ProductGridSkeleton } from "@/components/ui/Skeleton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Search Catalogue",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const getStr = (k: string) => (typeof sp[k] === "string" ? sp[k] : undefined);
  const q = getStr("q") || "";

  const data = await queryProducts({
    q,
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
        title={q ? `Results for "${q}"` : "Search Catalogue"}
        subtitle="Filter by size, colour, price, or discount to refine your search."
        products={data.products}
        total={data.total}
        page={data.page}
        totalPages={data.totalPages}
        availableSizes={data.availableSizes}
        availableColours={data.availableColours}
        basePath="/search"
        usingSampleFallback={data.usingSampleFallback}
      />
    </Suspense>
  );
}
