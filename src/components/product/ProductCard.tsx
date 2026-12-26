"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag } from "lucide-react";
import type { ProductDTO } from "@/types";
import { formatINR } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";

interface ProductCardProps {
  product: ProductDTO;
}

export function ProductCard({ product }: ProductCardProps) {
  const { wishlistIds, toggleWishlist, addToCart } = useStore();
  const isWishlisted = wishlistIds.includes(product._id);
  const defaultVariant =
    product.variants.find((v) => v.stock > 0) ?? product.variants[0];
  const image = product.images[0]?.url || "/images/cat-women.jpg";
  const inStock = product.totalStock > 0;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#E6DCD0] bg-white shadow-editorial transition duration-300 hover:-translate-y-0.5 hover:shadow-editorial-lg">
      {/* Image */}
      <div className="relative aspect-[3/4] overflow-hidden bg-[#F2EADF]">
        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          <Image
            src={image}
            alt={product.images[0]?.alt || product.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-col gap-1.5">
          {product.maxDiscountPercent > 0 && (
            <span className="rounded-full bg-[#E8892B] px-2.5 py-1 text-[11px] font-bold tracking-wide text-white shadow-xs">
              {product.maxDiscountPercent}% OFF
            </span>
          )}
          {product.isSample && (
            <span className="rounded-full bg-[#3B1642]/90 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#FBF7F0]">
              Sample
            </span>
          )}
          {!inStock && (
            <span className="rounded-full bg-[#222222]/85 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
              Out of Stock
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product._id)}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow-sm transition hover:scale-105 ${
            isWishlisted ? "text-rose-600" : "text-[#3B1642]"
          }`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? "fill-rose-600" : ""}`} />
        </button>

        {/* Quick add bar */}
        {inStock && defaultVariant && (
          <button
            type="button"
            onClick={() =>
              addToCart({
                productId: product._id,
                variantSku: defaultVariant.sku,
                quantity: 1,
              })
            }
            className="absolute right-3 bottom-3 left-3 flex translate-y-2 items-center justify-center gap-2 rounded-full bg-[#3B1642]/95 py-2.5 text-xs font-semibold text-[#FBF7F0] opacity-0 backdrop-blur-xs transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 hover:bg-[#2A0E30]"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Quick Add ({defaultVariant.size})
          </button>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col p-2.5 sm:p-4">
        <p className="truncate text-[10px] font-medium uppercase tracking-wider text-[#5F5754] sm:text-[11px]">
          {product.categoryName} · {product.subCategoryName}
        </p>
        <Link
          href={`/product/${product.slug}`}
          className="mt-1 line-clamp-2 font-display text-xs font-semibold leading-snug text-[#222222] transition hover:text-[#3B1642] sm:text-base"
        >
          {product.title}
        </Link>

        {/* Swatches */}
        {product.variants.length > 0 && (
          <div className="mt-2 flex items-center gap-1.5">
            {Array.from(new Map(product.variants.map((v) => [v.colour, v.colourHex])).entries())
              .slice(0, 4)
              .map(([colour, hex]) => (
                <span
                  key={colour}
                  title={colour}
                  className="h-3.5 w-3.5 rounded-full border border-[#D4C7B8]"
                  style={{ backgroundColor: hex }}
                />
              ))}
          </div>
        )}

        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pt-2.5 sm:pt-3">
          <span className="text-sm font-bold text-[#3B1642] sm:text-lg">
            {formatINR(product.minPrice)}
          </span>
          {product.minMrp > product.minPrice && (
            <span className="text-[11px] text-[#8A807A] line-through sm:text-xs">
              {formatINR(product.minMrp)}
            </span>
          )}
        </div>
        {product.ratingCount > 0 ? (
          <p className="mt-1 text-xs font-medium text-[#C96E16]">
            ★ {product.ratingAvg.toFixed(1)} ({product.ratingCount} verified)
          </p>
        ) : (
          <p className="mt-1 text-[11px] text-[#8A807A]">No reviews yet</p>
        )}
      </div>
    </article>
  );
}
