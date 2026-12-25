"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import type { ProductDTO } from "@/types";
import { ProductCard } from "@/components/product/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";

export default function WishlistPage() {
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/wishlist", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setProducts(d.products ?? []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="skeleton-shimmer h-64 rounded-3xl" />;

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-[#3B1642]">My Wishlist</h1>
      <div className="mt-6">
        {products.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            description="Tap the heart icon on any style to save it for later."
            actionLabel="Browse Collection"
            actionHref="/shop"
          />
        )}
      </div>
    </div>
  );
}
