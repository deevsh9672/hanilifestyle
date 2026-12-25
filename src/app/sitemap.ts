import type { MetadataRoute } from "next";
import { CATEGORY_TREE } from "@/lib/constants";
import { queryProducts } from "@/lib/data-service";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://hanilifestyle.vercel.app";
  const now = new Date();

  const staticRoutes = [
    "",
    "/shop",
    "/about",
    "/contact",
    "/shipping-policy",
    "/return-exchange",
    "/privacy-policy",
    "/terms",
    "/faq",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7,
  }));

  const categoryRoutes: MetadataRoute.Sitemap = [];
  for (const cat of CATEGORY_TREE) {
    categoryRoutes.push({
      url: `${baseUrl}/category/${cat.slug}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    });
    for (const sub of cat.subCategories) {
      categoryRoutes.push({
        url: `${baseUrl}/category/${sub.slug}`,
        lastModified: now,
        changeFrequency: "daily",
        priority: 0.8,
      });
    }
  }

  const { products } = await queryProducts({ limit: 48 });
  const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${baseUrl}/product/${p.slug}`,
    lastModified: p.createdAt ? new Date(p.createdAt) : now,
    changeFrequency: "daily",
    priority: 0.8,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
