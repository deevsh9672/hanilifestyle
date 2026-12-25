import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CATEGORY_TREE } from "@/lib/constants";
import { queryProducts } from "@/lib/data-service";
import { CatalogueView } from "@/components/product/CatalogueView";
import { ProductGridSkeleton } from "@/components/ui/Skeleton";

export const dynamic = "force-dynamic";

function resolveCategory(slug: string) {
  for (const parent of CATEGORY_TREE) {
    if (parent.slug === slug) {
      return { name: `${parent.name}'s Collection`, description: parent.description };
    }
    const sub = parent.subCategories.find((s) => s.slug === slug);
    if (sub) {
      return {
        name: `${parent.name} · ${sub.name}`,
        description: `Explore ${sub.name.toLowerCase()} for ${parent.name.toLowerCase()} at Hani Life Style, Sanganer, Jaipur.`,
      };
    }
  }
  return null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const info = resolveCategory(slug);
  if (!info) return { title: "Category" };
  return {
    title: `${info.name} — Clothing Store in Sanganer Jaipur`,
    description: info.description,
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const info = resolveCategory(slug);
  if (!info) notFound();

  const sp = await searchParams;
  const getStr = (k: string) => (typeof sp[k] === "string" ? sp[k] : undefined);

  const data = await queryProducts({
    category: slug,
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
        title={info.name}
        subtitle={info.description}
        products={data.products}
        total={data.total}
        page={data.page}
        totalPages={data.totalPages}
        availableSizes={data.availableSizes}
        availableColours={data.availableColours}
        activeCategory={slug}
        basePath={`/category/${slug}`}
        usingSampleFallback={data.usingSampleFallback}
      />
    </Suspense>
  );
}
