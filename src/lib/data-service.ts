import { connectDB, isMongoConfigured } from "./db";
import { Product } from "@/models/Product";
import { Banner } from "@/models/Banner";
import { Settings } from "@/models/Settings";
import {
  DEFAULT_STORE_SETTINGS,
  SAMPLE_BANNERS,
  SAMPLE_PRODUCTS,
} from "./sample-data";
import type { BannerDTO, ProductDTO } from "@/types";

export function serializeProduct(doc: Record<string, unknown>): ProductDTO {
  return {
    _id: String(doc._id),
    title: String(doc.title || ""),
    slug: String(doc.slug || ""),
    brand: String(doc.brand || "Hani Life Style"),
    shortDescription: String(doc.shortDescription || ""),
    description: String(doc.description || ""),
    categorySlug: String(doc.categorySlug || ""),
    categoryName: String(doc.categoryName || ""),
    subCategorySlug: String(doc.subCategorySlug || ""),
    subCategoryName: String(doc.subCategoryName || ""),
    gender: (doc.gender as ProductDTO["gender"]) || "WOMEN",
    fabric: String(doc.fabric || ""),
    careInstructions: String(doc.careInstructions || ""),
    fit: String(doc.fit || ""),
    occasion: String(doc.occasion || ""),
    sizeGuideType: (doc.sizeGuideType as ProductDTO["sizeGuideType"]) || "WOMEN",
    collectionTags: Array.isArray(doc.collectionTags) ? (doc.collectionTags as string[]) : [],
    images: Array.isArray(doc.images) ? (doc.images as ProductDTO["images"]) : [],
    variants: Array.isArray(doc.variants) ? (doc.variants as ProductDTO["variants"]) : [],
    minPrice: Number(doc.minPrice || 0),
    maxPrice: Number(doc.maxPrice || 0),
    minMrp: Number(doc.minMrp || 0),
    maxDiscountPercent: Number(doc.maxDiscountPercent || 0),
    totalStock: Number(doc.totalStock || 0),
    colours: Array.isArray(doc.colours) ? (doc.colours as string[]) : [],
    sizes: Array.isArray(doc.sizes) ? (doc.sizes as string[]) : [],
    ratingAvg: Number(doc.ratingAvg || 0),
    ratingCount: Number(doc.ratingCount || 0),
    isSample: Boolean(doc.isSample),
    isFeatured: Boolean(doc.isFeatured),
    isActive: doc.isActive !== false,
    createdAt: doc.createdAt ? new Date(doc.createdAt as string).toISOString() : undefined,
  };
}

export interface ProductQueryOptions {
  category?: string;
  tag?: string;
  q?: string;
  sizes?: string[];
  colours?: string[];
  minPrice?: number;
  maxPrice?: number;
  minDiscount?: number;
  sort?: string;
  page?: number;
  limit?: number;
}

export async function queryProducts(opts: ProductQueryOptions): Promise<{
  products: ProductDTO[];
  total: number;
  page: number;
  totalPages: number;
  availableSizes: string[];
  availableColours: string[];
  usingSampleFallback: boolean;
}> {
  const page = Math.max(1, opts.page || 1);
  const limit = Math.min(48, Math.max(1, opts.limit || 12));

  if (isMongoConfigured()) {
    try {
      await connectDB();
      const filter: Record<string, unknown> = { isActive: true };

      if (opts.category) {
        filter.$or = [
          { categorySlug: opts.category },
          { subCategorySlug: opts.category },
        ];
      }
      if (opts.tag) {
        filter.collectionTags = opts.tag;
      }
      if (opts.q && opts.q.trim()) {
        filter.$text = { $search: opts.q.trim() };
      }
      if (opts.sizes && opts.sizes.length > 0) {
        filter.sizes = { $in: opts.sizes };
      }
      if (opts.colours && opts.colours.length > 0) {
        filter.colours = { $in: opts.colours };
      }
      if (opts.minPrice !== undefined || opts.maxPrice !== undefined) {
        const priceRange: Record<string, number> = {};
        if (opts.minPrice !== undefined) priceRange.$gte = opts.minPrice;
        if (opts.maxPrice !== undefined) priceRange.$lte = opts.maxPrice;
        filter.minPrice = priceRange;
      }
      if (opts.minDiscount !== undefined && opts.minDiscount > 0) {
        filter.maxDiscountPercent = { $gte: opts.minDiscount };
      }

      let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
      if (opts.sort === "price_asc") sortObj = { minPrice: 1 };
      else if (opts.sort === "price_desc") sortObj = { minPrice: -1 };
      else if (opts.sort === "discount") sortObj = { maxDiscountPercent: -1 };
      else if (opts.sort === "popular") sortObj = { soldCount: -1, isFeatured: -1 };

      const [docs, total, allSizes, allColours] = await Promise.all([
        Product.find(filter)
          .sort(sortObj)
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),
        Product.countDocuments(filter),
        Product.distinct("sizes", { isActive: true }),
        Product.distinct("colours", { isActive: true }),
      ]);

      return {
        products: docs.map((d) => serializeProduct(d as unknown as Record<string, unknown>)),
        total,
        page,
        totalPages: Math.max(1, Math.ceil(total / limit)),
        availableSizes: allSizes.filter(Boolean),
        availableColours: allColours.filter(Boolean),
        usingSampleFallback: false,
      };
    } catch {
      // Fall back to sample catalog if MongoDB isn't reachable
    }
  }

  let list = [...SAMPLE_PRODUCTS];
  if (opts.category) {
    list = list.filter(
      (p) => p.categorySlug === opts.category || p.subCategorySlug === opts.category
    );
  }
  if (opts.tag) {
    list = list.filter((p) => p.collectionTags.includes(opts.tag!));
  }
  if (opts.q && opts.q.trim()) {
    const q = opts.q.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.subCategoryName.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q)
    );
  }
  if (opts.sizes && opts.sizes.length > 0) {
    list = list.filter((p) => p.sizes.some((s) => opts.sizes!.includes(s)));
  }
  if (opts.colours && opts.colours.length > 0) {
    list = list.filter((p) => p.colours.some((c) => opts.colours!.includes(c)));
  }
  if (opts.minPrice !== undefined) {
    list = list.filter((p) => p.minPrice >= opts.minPrice!);
  }
  if (opts.maxPrice !== undefined) {
    list = list.filter((p) => p.minPrice <= opts.maxPrice!);
  }
  if (opts.minDiscount !== undefined && opts.minDiscount > 0) {
    list = list.filter((p) => p.maxDiscountPercent >= opts.minDiscount!);
  }

  if (opts.sort === "price_asc") list.sort((a, b) => a.minPrice - b.minPrice);
  else if (opts.sort === "price_desc") list.sort((a, b) => b.minPrice - a.minPrice);
  else if (opts.sort === "discount")
    list.sort((a, b) => b.maxDiscountPercent - a.maxDiscountPercent);

  const total = list.length;
  const paged = list.slice((page - 1) * limit, page * limit);
  const availableSizes = Array.from(new Set(SAMPLE_PRODUCTS.flatMap((p) => p.sizes)));
  const availableColours = Array.from(new Set(SAMPLE_PRODUCTS.flatMap((p) => p.colours)));

  return {
    products: paged,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    availableSizes,
    availableColours,
    usingSampleFallback: true,
  };
}

export async function getProductBySlug(slug: string): Promise<ProductDTO | null> {
  if (isMongoConfigured()) {
    try {
      await connectDB();
      const doc = await Product.findOne({ slug, isActive: true }).lean();
      if (doc) return serializeProduct(doc as unknown as Record<string, unknown>);
    } catch {
      // fall through
    }
  }
  return SAMPLE_PRODUCTS.find((p) => p.slug === slug) ?? null;
}

export async function getActiveBanners(): Promise<BannerDTO[]> {
  if (isMongoConfigured()) {
    try {
      await connectDB();
      const docs = await Banner.find({ placement: "HERO", isActive: true })
        .sort({ sortOrder: 1, createdAt: -1 })
        .lean();
      if (docs.length > 0) {
        return docs.map((d) => ({
          _id: String(d._id),
          title: d.title,
          subtitle: d.subtitle || "",
          badge: d.badge || "",
          ctaText: d.ctaText || "Shop Now",
          ctaLink: d.ctaLink || "/shop",
          desktopImage: d.desktopImage,
          mobileImage: d.mobileImage,
          placement: d.placement,
          sortOrder: d.sortOrder,
          isActive: d.isActive,
        }));
      }
    } catch {
      // fall through
    }
  }
  return SAMPLE_BANNERS;
}

export async function getStoreSettings() {
  if (isMongoConfigured()) {
    try {
      await connectDB();
      const doc = await Settings.findOne({ key: "STORE_SETTINGS" }).lean();
      if (doc) {
        return {
          ...DEFAULT_STORE_SETTINGS,
          ...doc,
          _id: undefined,
        };
      }
    } catch {
      // fall through
    }
  }
  return DEFAULT_STORE_SETTINGS;
}
