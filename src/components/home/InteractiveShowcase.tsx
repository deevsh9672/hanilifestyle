"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ProductDTO } from "@/types";
import { ProductCard } from "@/components/product/ProductCard";

const FILTER_TABS = [
  { key: "all", label: "All Styles", href: "/shop" },
  { key: "men", label: "Men", href: "/category/men" },
  { key: "women", label: "Women", href: "/category/women" },
  { key: "kids", label: "Kids", href: "/category/kids" },
  { key: "women-kurtis", label: "Kurtis", href: "/category/women-kurtis" },
  { key: "women-sarees", label: "Sarees", href: "/category/women-sarees" },
  { key: "women-lehengas", label: "Lehengas", href: "/category/women-lehengas" },
  { key: "women-suits", label: "Suits", href: "/category/women-suits" },
  { key: "men-ethnic-wear", label: "Men Ethnic", href: "/category/men-ethnic-wear" },
  { key: "men-shirts", label: "Shirts", href: "/category/men-shirts" },
  { key: "men-jeans", label: "Men Jeans", href: "/category/men-jeans" },
  { key: "kids-boys", label: "Boys", href: "/category/kids-boys" },
  { key: "kids-girls", label: "Girls", href: "/category/kids-girls" },
  { key: "kids-infants", label: "Infants", href: "/category/kids-infants" },
  { key: "winter", label: "Winter Wear", href: "/shop?tag=winter" },
] as const;

export function InteractiveShowcase({ products }: { products: ProductDTO[] }) {
  const [active, setActive] = useState<string>("all");

  const FEATURED_SLUGS = [
    "plum-zari-embroidered-anarkali-suit-set",
    "jaipur-print-tiered-cotton-midi-dress",
    "plum-pique-classic-polo-tshirt",
    "dark-indigo-stretch-slim-fit-jeans",
    "girls-ivory-floral-cotton-frock",
    "embroidered-ivory-peplum-cotton-top",
    "tailored-charcoal-formal-trousers",
    "organic-cotton-muslin-infant-romper-set",
  ];

  const filtered = (() => {
    if (active === "all") {
      const picked = FEATURED_SLUGS.map((slug) =>
        products.find((p) => p.slug === slug)
      ).filter((p): p is ProductDTO => Boolean(p));
      return picked.length >= 4 ? picked : products.slice(0, 8);
    }
    if (active === "men" || active === "women" || active === "kids") {
      return products.filter((p) => p.categorySlug === active).slice(0, 8);
    }
    if (active === "winter") {
      return products.filter((p) => p.collectionTags.includes("winter")).slice(0, 8);
    }
    return products.filter((p) => p.subCategorySlug === active).slice(0, 8);
  })();

  const activeTab = FILTER_TABS.find((t) => t.key === active) || FILTER_TABS[0];

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C96E16]">
            Interactive Catalogue Explorer
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-[#3B1642] sm:text-4xl">
            Browse Every Rack Instantly
          </h2>
        </div>
        <Link
          href={activeTab.href}
          className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B1642] hover:text-[#C96E16]"
        >
          View all {activeTab.label}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      {/* Scrollable pill filter bar */}
      <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-2">
        {FILTER_TABS.map((tab) => {
          const isActive = active === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActive(tab.key)}
              className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-250 sm:text-sm ${
                isActive
                  ? "border-[#3B1642] bg-[#3B1642] text-[#FBF7F0] shadow-[0_8px_18px_-8px_rgba(59,22,66,0.55)]"
                  : "border-[#E6DCD0] bg-white text-[#3B3330] hover:border-[#E8892B] hover:text-[#3B1642]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Filtered Grid */}
      <div key={active} className="animate-fade-up mt-7 grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-4">
        {filtered.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
}
