"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { SlidersHorizontal, X, Search as SearchIcon } from "lucide-react";
import type { ProductDTO } from "@/types";
import { CATEGORY_TREE } from "@/lib/constants";
import { ProductCard } from "./ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";

interface CatalogueViewProps {
  title: string;
  subtitle?: string;
  products: ProductDTO[];
  total: number;
  page: number;
  totalPages: number;
  availableSizes: string[];
  availableColours: string[];
  activeCategory?: string;
  basePath: string;
  usingSampleFallback?: boolean;
}

export function CatalogueView({
  title,
  subtitle,
  products,
  total,
  page,
  totalPages,
  availableSizes,
  availableColours,
  activeCategory,
  basePath,
  usingSampleFallback,
}: CatalogueViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  const selectedSizes = (searchParams.get("sizes") || "").split(",").filter(Boolean);
  const selectedColours = (searchParams.get("colours") || "").split(",").filter(Boolean);
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const minDiscount = searchParams.get("minDiscount") || "";
  const sort = searchParams.get("sort") || "newest";
  const tag = searchParams.get("tag") || "";

  function updateParams(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (!v) params.delete(k);
      else params.set(k, v);
    }
    if (!("page" in updates)) params.set("page", "1");
    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  }

  function toggleMulti(key: "sizes" | "colours", value: string, current: string[]) {
    const exists = current.includes(value);
    const next = exists ? current.filter((v) => v !== value) : [...current, value];
    updateParams({ [key]: next.length ? next.join(",") : null });
  }

  const filterContent = (
    <div className="space-y-6">
      {/* Categories */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#3B1642]">
          Categories
        </h3>
        <div className="mt-3 space-y-2">
          <Link
            href="/shop"
            className={`block rounded-lg px-2.5 py-1.5 text-sm transition ${
              !activeCategory ? "bg-[#F3EDF5] font-semibold text-[#3B1642]" : "text-[#5F5754] hover:bg-[#FBF7F0]"
            }`}
          >
            All Collections
          </Link>
          {CATEGORY_TREE.map((cat) => (
            <div key={cat.slug} className="space-y-1">
              <Link
                href={`/category/${cat.slug}`}
                className={`block rounded-lg px-2.5 py-1.5 text-sm font-medium transition ${
                  activeCategory === cat.slug
                    ? "bg-[#3B1642] text-[#FBF7F0]"
                    : "text-[#222222] hover:bg-[#FBF7F0]"
                }`}
              >
                {cat.name}
              </Link>
              <div className="ml-3 space-y-0.5 border-l border-[#E6DCD0] pl-2.5">
                {cat.subCategories.map((sub) => (
                  <Link
                    key={sub.slug}
                    href={`/category/${sub.slug}`}
                    className={`block rounded-md px-2 py-1 text-xs transition ${
                      activeCategory === sub.slug
                        ? "bg-[#FDF1E3] font-semibold text-[#C96E16]"
                        : "text-[#5F5754] hover:text-[#3B1642]"
                    }`}
                  >
                    {sub.name}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Price */}
      <div className="border-t border-[#E6DCD0] pt-5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#3B1642]">
          Price Range (₹)
        </h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {[
            { label: "Under ₹1,000", min: "", max: "1000" },
            { label: "₹1,000 – ₹2,500", min: "1000", max: "2500" },
            { label: "₹2,500 – ₹5,000", min: "2500", max: "5000" },
            { label: "Above ₹5,000", min: "5000", max: "" },
          ].map((band) => {
            const active = minPrice === band.min && maxPrice === band.max;
            return (
              <button
                key={band.label}
                type="button"
                onClick={() =>
                  updateParams({
                    minPrice: active ? null : band.min || null,
                    maxPrice: active ? null : band.max || null,
                  })
                }
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  active
                    ? "border-[#3B1642] bg-[#3B1642] text-white"
                    : "border-[#E6DCD0] bg-white text-[#222222] hover:border-[#3B1642]"
                }`}
              >
                {band.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Size */}
      {availableSizes.length > 0 && (
        <div className="border-t border-[#E6DCD0] pt-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#3B1642]">Size</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {availableSizes.map((s) => {
              const active = selectedSizes.includes(s);
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleMulti("sizes", s, selectedSizes)}
                  className={`min-w-10 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "border-[#3B1642] bg-[#3B1642] text-white"
                      : "border-[#E6DCD0] bg-white text-[#222222] hover:border-[#3B1642]"
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Colour */}
      {availableColours.length > 0 && (
        <div className="border-t border-[#E6DCD0] pt-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#3B1642]">Colour</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {availableColours.map((c) => {
              const active = selectedColours.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleMulti("colours", c, selectedColours)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    active
                      ? "border-[#E8892B] bg-[#FDF1E3] text-[#3B1642]"
                      : "border-[#E6DCD0] bg-white text-[#222222] hover:border-[#3B1642]"
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Discount */}
      <div className="border-t border-[#E6DCD0] pt-5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#3B1642]">Discount</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {["10", "20", "30"].map((pct) => {
            const active = minDiscount === pct;
            return (
              <button
                key={pct}
                type="button"
                onClick={() => updateParams({ minDiscount: active ? null : pct })}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  active
                    ? "border-[#E8892B] bg-[#E8892B] text-white"
                    : "border-[#E6DCD0] bg-white text-[#222222] hover:border-[#E8892B]"
                }`}
              >
                {pct}% & above
              </button>
            );
          })}
        </div>
      </div>

      {/* Clear */}
      {(selectedSizes.length > 0 ||
        selectedColours.length > 0 ||
        minPrice ||
        maxPrice ||
        minDiscount ||
        tag) && (
        <button
          type="button"
          onClick={() => router.push(basePath)}
          className="w-full rounded-full border border-[#3B1642]/30 py-2 text-xs font-semibold text-[#3B1642] hover:bg-[#F3EDF5]"
        >
          Clear All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E6DCD0] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#3B1642] sm:text-4xl">
            {title}
          </h1>
          {subtitle && <p className="mt-2 max-w-2xl text-sm text-[#5F5754]">{subtitle}</p>}
          <p className="mt-2 text-xs font-medium text-[#8A807A]">
            Showing {products.length} of {total} {total === 1 ? "item" : "items"}
            {usingSampleFallback && " · Sample catalogue preview"}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setFilterDrawerOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-[#E6DCD0] bg-white px-4 py-2 text-xs font-semibold text-[#3B1642] lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>

          <label className="sr-only" htmlFor="sort-select">
            Sort products
          </label>
          <select
            id="sort-select"
            value={sort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className="shrink-0 whitespace-nowrap rounded-full border border-[#E6DCD0] bg-white px-4 py-2 text-xs font-semibold text-[#222222] focus:border-[#3B1642] focus:outline-none sm:text-sm"
          >
            <option value="newest">Sort: Newest</option>
            <option value="popular">Sort: Popular</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="discount">Highest Discount</option>
          </select>
        </div>
      </div>

      {/* Layout */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-28 rounded-3xl border border-[#E6DCD0] bg-white p-6 shadow-editorial">
            {filterContent}
          </div>
        </aside>

        {/* Grid */}
        <div className="lg:col-span-9">
          {products.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => updateParams({ page: String(page - 1) })}
                    className="rounded-full border border-[#E6DCD0] bg-white px-4 py-2 text-xs font-semibold text-[#3B1642] disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="px-3 text-xs font-medium text-[#5F5754]">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => updateParams({ page: String(page + 1) })}
                    className="rounded-full border border-[#E6DCD0] bg-white px-4 py-2 text-xs font-semibold text-[#3B1642] disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <EmptyState
              icon={SearchIcon}
              title="No matching styles found"
              description="Try loosening a size, colour, or price filter — or explore all new arrivals."
              actionLabel="View All Products"
              actionHref="/shop"
            />
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {filterDrawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setFilterDrawerOpen(false)}
          />
          <aside className="relative z-10 ml-auto flex h-full w-80 max-w-[85vw] flex-col overflow-y-auto bg-white p-5 shadow-editorial-lg">
            <div className="mb-4 flex items-center justify-between border-b border-[#E6DCD0] pb-3">
              <h2 className="font-display text-xl font-semibold text-[#3B1642]">Filters</h2>
              <button
                type="button"
                onClick={() => setFilterDrawerOpen(false)}
                aria-label="Close filters"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterContent}
          </aside>
        </div>
      )}
    </div>
  );
}
