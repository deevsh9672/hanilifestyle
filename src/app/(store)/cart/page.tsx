"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, Trash2, Plus, Minus, Tag, ArrowRight } from "lucide-react";
import type { CartItemView, PricingSummary } from "@/types";
import { formatINR } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";
import { EmptyState } from "@/components/ui/EmptyState";

export default function CartPage() {
  const { setCartCount, toast } = useStore();
  const [items, setItems] = useState<CartItemView[]>([]);
  const [summary, setSummary] = useState<(PricingSummary & { couponError?: string }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [couponInput, setCouponInput] = useState("");
  const [updatingSku, setUpdatingSku] = useState<string | null>(null);

  const fetchCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      const data = await res.json();
      setItems(data.items ?? []);
      setSummary(data.summary ?? null);
      setCartCount(data.summary?.itemCount ?? 0);
      if (data.couponCode) setCouponInput(data.couponCode);
    } catch {
      toast("Could not load cart", "error");
    } finally {
      setLoading(false);
    }
  }, [setCartCount, toast]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  async function updateQty(sku: string, quantity: number) {
    setUpdatingSku(sku);
    await fetch("/api/cart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variantSku: sku, quantity }),
    });
    await fetchCart();
    setUpdatingSku(null);
  }

  async function applyCoupon(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/cart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ couponCode: couponInput.trim() || null }),
    });
    await fetchCart();
  }

  async function removeCoupon() {
    setCouponInput("");
    await fetch("/api/cart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ couponCode: null }),
    });
    await fetchCart();
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="skeleton-shimmer h-10 w-48 rounded-full" />
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="skeleton-shimmer h-64 rounded-3xl lg:col-span-8" />
          <div className="skeleton-shimmer h-64 rounded-3xl lg:col-span-4" />
        </div>
      </div>
    );
  }

  if (!items.length || !summary) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Discover kurtis, sarees, sharp menswear, and kids' festive outfits in our new collection."
          actionLabel="Start Shopping"
          actionHref="/shop"
        />
      </div>
    );
  }

  const remainingForFreeShip = Math.max(
    0,
    summary.freeShippingThreshold - Math.max(0, summary.subtotal - summary.couponDiscount)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      <h1 className="font-display text-3xl font-semibold text-[#3B1642] sm:text-4xl">
        Shopping Cart ({summary.itemCount})
      </h1>

      {remainingForFreeShip > 0 ? (
        <p className="mt-2 text-xs font-medium text-[#C96E16]">
          Add {formatINR(remainingForFreeShip)} more to unlock free standard delivery!
        </p>
      ) : (
        <p className="mt-2 text-xs font-semibold text-emerald-700">
          🎉 You&apos;ve unlocked free standard delivery!
        </p>
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Items */}
        <div className="space-y-4 lg:col-span-8">
          {items.map((item) => (
            <div
              key={item.variantSku}
              className="flex gap-4 rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-editorial sm:gap-5 sm:p-5"
            >
              <Link
                href={`/product/${item.slug}`}
                className="relative h-28 w-22 shrink-0 overflow-hidden rounded-xl bg-[#F2EADF]"
              >
                <Image src={item.image} alt={item.title} fill sizes="88px" className="object-cover" />
              </Link>
              <div className="flex flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/product/${item.slug}`}
                      className="font-display text-base font-semibold text-[#222222] hover:text-[#3B1642] sm:text-lg"
                    >
                      {item.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-[#5F5754]">
                      Colour: {item.colour} · Size: {item.size}
                    </p>
                    <p className="text-[11px] text-[#8A807A]">SKU: {item.variantSku}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateQty(item.variantSku, 0)}
                    aria-label="Remove item"
                    className="rounded-lg p-1.5 text-[#8A807A] transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                  <div className="inline-flex items-center rounded-full border border-[#E6DCD0] bg-[#FBF7F0]">
                    <button
                      type="button"
                      disabled={updatingSku === item.variantSku}
                      onClick={() => updateQty(item.variantSku, item.quantity - 1)}
                      className="p-2 text-[#3B1642] hover:opacity-70"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-8 text-center text-sm font-semibold">{item.quantity}</span>
                    <button
                      type="button"
                      disabled={updatingSku === item.variantSku || item.quantity >= item.stock}
                      onClick={() => updateQty(item.variantSku, item.quantity + 1)}
                      className="p-2 text-[#3B1642] hover:opacity-70 disabled:opacity-40"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="text-right">
                    <span className="text-base font-bold text-[#3B1642]">
                      {formatINR(item.lineTotal)}
                    </span>
                    {item.mrp > item.sellingPrice && (
                      <span className="ml-2 text-xs text-[#8A807A] line-through">
                        {formatINR(item.mrp * item.quantity)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28 rounded-3xl border border-[#E6DCD0] bg-white p-6 shadow-editorial">
            <h2 className="font-display text-xl font-semibold text-[#3B1642]">Price Summary</h2>

            {/* Coupon */}
            <form onSubmit={applyCoupon} className="mt-4 flex gap-2">
              <div className="relative flex-1">
                <Tag className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#E8892B]" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Coupon (e.g. HANI10)"
                  className="w-full rounded-full border border-[#E6DCD0] bg-[#FBF7F0] py-2 pr-3 pl-9 text-xs font-semibold uppercase focus:border-[#3B1642] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-full bg-[#3B1642] px-4 py-2 text-xs font-semibold text-[#FBF7F0] hover:bg-[#2A0E30]"
              >
                Apply
              </button>
            </form>
            {summary.couponCode && (
              <p className="mt-2 flex items-center justify-between text-xs font-medium text-emerald-700">
                <span>Coupon {summary.couponCode} applied!</span>
                <button type="button" onClick={removeCoupon} className="underline">
                  Remove
                </button>
              </p>
            )}
            {summary.couponError && (
              <p className="mt-2 text-xs text-rose-600">{summary.couponError}</p>
            )}

            <dl className="mt-5 space-y-2.5 border-t border-[#E6DCD0] pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#5F5754]">Total MRP</dt>
                <dd>{formatINR(summary.mrpTotal)}</dd>
              </div>
              <div className="flex justify-between text-emerald-700">
                <dt>Product Discount</dt>
                <dd>−{formatINR(summary.productDiscount)}</dd>
              </div>
              {summary.couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <dt>Coupon ({summary.couponCode})</dt>
                  <dd>−{formatINR(summary.couponDiscount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-[#5F5754]">Shipping Charge</dt>
                <dd>{summary.shippingCharge === 0 ? "FREE" : formatINR(summary.shippingCharge)}</dd>
              </div>
              <div className="flex justify-between border-t border-[#E6DCD0] pt-3 text-base font-bold text-[#3B1642]">
                <dt>Estimated Total</dt>
                <dd>{formatINR(summary.grandTotal)}</dd>
              </div>
            </dl>
            <p className="mt-2 text-[11px] text-[#8A807A]">
              Final payable amount (including COD fee if selected) is verified on the server at checkout.
            </p>

            <Link
              href="/checkout"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#E8892B] py-3.5 text-sm font-semibold text-[#2A0E30] shadow-editorial transition hover:bg-[#f29c44]"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
