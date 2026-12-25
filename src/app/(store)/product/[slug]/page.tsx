import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlug, queryProducts } from "@/lib/data-service";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { Review } from "@/models/Review";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";
import { ProductCard } from "@/components/product/ProductCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };
  return {
    title: `${product.title} — ${product.categoryName}`,
    description: product.shortDescription || product.description,
    openGraph: {
      title: product.title,
      description: product.shortDescription,
      images: product.images[0]?.url ? [{ url: product.images[0].url }] : [],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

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

  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const productSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.shortDescription || product.description,
    image: product.images.map((i) =>
      i.url.startsWith("http") ? i.url : `${siteUrl}${i.url}`
    ),
    brand: { "@type": "Brand", name: product.brand },
    sku: product.variants[0]?.sku,
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.minPrice,
      availability:
        product.totalStock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      url: `${siteUrl}/product/${product.slug}`,
    },
  };
  // Never emit fabricated aggregateRating when no verified reviews exist
  if (product.ratingCount > 0) {
    productSchema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: product.ratingAvg,
      reviewCount: product.ratingCount,
    };
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <ProductDetailClient product={product} reviews={reviews} />
      {similar.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:pb-20">
          <h2 className="font-display text-2xl font-semibold text-[#3B1642] sm:text-3xl">
            Similar Styles You May Like
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {similar.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
