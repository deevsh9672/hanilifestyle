"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  ShoppingBag,
  MessageCircle,
  Ruler,
  Truck,
  CheckCircle2,
  AlertCircle,
  X,
  Star,
  ZoomIn,
} from "lucide-react";
import type { ProductDTO } from "@/types";
import { SIZE_GUIDES } from "@/lib/constants";
import {
  buildProductWhatsAppUrl,
  calcDiscountPercent,
  formatDate,
  formatINR,
} from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";

interface ReviewDTO {
  _id: string;
  userName: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  isVerifiedPurchase: boolean;
}

export function ProductDetailClient({
  product,
  reviews,
}: {
  product: ProductDTO;
  reviews: ReviewDTO[];
}) {
  const router = useRouter();
  const { wishlistIds, toggleWishlist, addToCart } = useStore();

  const colours = Array.from(
    new Map(product.variants.map((v) => [v.colour, v.colourHex])).entries()
  );
  const [selectedColour, setSelectedColour] = useState(colours[0]?.[0] || "");
  const sizesForColour = product.variants.filter(
    (v) => !selectedColour || v.colour === selectedColour
  );
  const [selectedSku, setSelectedSku] = useState(
    (sizesForColour.find((v) => v.stock > 0) ?? sizesForColour[0])?.sku || ""
  );

  const selectedVariant =
    product.variants.find((v) => v.sku === selectedSku) ?? product.variants[0];

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [pincode, setPincode] = useState("");
  const [pincodeResult, setPincodeResult] = useState<{
    serviceable: boolean;
    message: string;
    codAvailable?: boolean;
  } | null>(null);
  const [checkingPin, setCheckingPin] = useState(false);
  const [adding, setAdding] = useState(false);

  const isWishlisted = wishlistIds.includes(product._id);
  const discount = selectedVariant
    ? calcDiscountPercent(selectedVariant.mrp, selectedVariant.sellingPrice)
    : product.maxDiscountPercent;
  const inStock = selectedVariant ? selectedVariant.stock > 0 : product.totalStock > 0;
  const guide = SIZE_GUIDES[product.sizeGuideType] || SIZE_GUIDES.WOMEN;
  const images = product.images.length
    ? product.images
    : [{ url: "/images/cat-women.jpg", alt: product.title }];

  function handleColourSelect(colour: string) {
    setSelectedColour(colour);
    const matching = product.variants.filter((v) => v.colour === colour);
    const firstAvail = matching.find((v) => v.stock > 0) ?? matching[0];
    if (firstAvail) setSelectedSku(firstAvail.sku);
  }

  async function handleAdd(goToCheckout = false) {
    if (!selectedVariant || !inStock) return;
    setAdding(true);
    const ok = await addToCart({
      productId: product._id,
      variantSku: selectedVariant.sku,
      quantity: 1,
    });
    setAdding(false);
    if (ok && goToCheckout) {
      router.push("/checkout");
    }
  }

  async function checkPincode(e: React.FormEvent) {
    e.preventDefault();
    setCheckingPin(true);
    setPincodeResult(null);
    try {
      const res = await fetch(
        `/api/products/pincode-check?pincode=${encodeURIComponent(pincode.trim())}`
      );
      const data = await res.json();
      setPincodeResult(data);
    } catch {
      setPincodeResult({ serviceable: false, message: "Could not check pincode right now." });
    } finally {
      setCheckingPin(false);
    }
  }

  const whatsappUrl = buildProductWhatsAppUrl({
    title: product.title,
    colour: selectedVariant?.colour,
    size: selectedVariant?.size,
    price: selectedVariant?.sellingPrice,
    url: typeof window !== "undefined" ? window.location.href : undefined,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[#5F5754]">
        <Link href="/" className="hover:text-[#3B1642]">Home</Link>
        <span className="mx-2">/</span>
        <Link href={`/category/${product.categorySlug}`} className="hover:text-[#3B1642]">
          {product.categoryName}
        </Link>
        {product.subCategorySlug && (
          <>
            <span className="mx-2">/</span>
            <Link href={`/category/${product.subCategorySlug}`} className="hover:text-[#3B1642]">
              {product.subCategoryName}
            </Link>
          </>
        )}
        <span className="mx-2">/</span>
        <span className="text-[#222222]">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Gallery */}
        <div className="lg:col-span-6">
          <div
            onClick={() => setZoomed(true)}
            className="group relative aspect-[3/4] cursor-zoom-in overflow-hidden rounded-3xl border border-[#E6DCD0] bg-white shadow-editorial"
          >
            <Image
              src={images[activeImageIdx]?.url || images[0].url}
              alt={images[activeImageIdx]?.alt || product.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute right-4 bottom-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#3B1642] shadow-sm">
              <ZoomIn className="h-4 w-4" />
            </span>
            {product.isSample && (
              <span className="absolute top-4 left-4 rounded-full bg-[#3B1642]/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#FBF7F0]">
                Sample Product
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={`${img.url}-${i}`}
                  type="button"
                  onClick={() => setActiveImageIdx(i)}
                  className={`relative h-24 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    i === activeImageIdx ? "border-[#3B1642]" : "border-[#E6DCD0] opacity-75 hover:opacity-100"
                  }`}
                >
                  <Image src={img.url} alt={img.alt || product.title} fill sizes="80px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="lg:col-span-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E8892B]">
            {product.brand} · {product.subCategoryName || product.categoryName}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold leading-tight text-[#3B1642] sm:text-4xl">
            {product.title}
          </h1>

          {/* Honest review summary */}
          <div className="mt-3 flex items-center gap-3 text-xs">
            {product.ratingCount > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF1E3] px-2.5 py-1 font-semibold text-[#C96E16]">
                <Star className="h-3.5 w-3.5 fill-[#E8892B] text-[#E8892B]" />
                {product.ratingAvg.toFixed(1)} · {product.ratingCount} verified review
                {product.ratingCount > 1 ? "s" : ""}
              </span>
            ) : (
              <span className="text-[#8A807A]">No verified reviews yet</span>
            )}
            {selectedVariant && (
              <span className="text-[#8A807A]">SKU: {selectedVariant.sku}</span>
            )}
          </div>

          {/* Pricing */}
          <div className="mt-5 flex flex-wrap items-baseline gap-3 border-b border-[#E6DCD0] pb-5">
            <span className="text-3xl font-bold text-[#3B1642]">
              {formatINR(selectedVariant?.sellingPrice ?? product.minPrice)}
            </span>
            {(selectedVariant?.mrp ?? product.minMrp) >
              (selectedVariant?.sellingPrice ?? product.minPrice) && (
              <>
                <span className="text-lg text-[#8A807A] line-through">
                  {formatINR(selectedVariant?.mrp ?? product.minMrp)}
                </span>
                <span className="rounded-full bg-[#E8892B] px-3 py-1 text-xs font-bold text-white">
                  {discount}% OFF
                </span>
              </>
            )}
            <p className="w-full text-xs text-[#5F5754]">Inclusive of all taxes</p>
          </div>

          {/* Colour Selection */}
          {colours.length > 0 && (
            <div className="mt-6">
              <p className="text-xs font-bold uppercase tracking-wider text-[#222222]">
                Colour: <span className="font-normal text-[#5F5754]">{selectedColour}</span>
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2.5">
                {colours.map(([colour, hex]) => (
                  <button
                    key={colour}
                    type="button"
                    onClick={() => handleColourSelect(colour)}
                    className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                      selectedColour === colour
                        ? "border-[#3B1642] bg-[#F3EDF5] text-[#3B1642]"
                        : "border-[#E6DCD0] bg-white text-[#222222] hover:border-[#3B1642]"
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-black/15"
                      style={{ backgroundColor: hex }}
                    />
                    {colour}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size Selection */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-[#222222]">
                Select Size
              </p>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#3B1642] underline-offset-4 hover:underline"
              >
                <Ruler className="h-3.5 w-3.5 text-[#E8892B]" />
                Size Guide
              </button>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2.5">
              {sizesForColour.map((v) => {
                const active = selectedVariant?.sku === v.sku;
                const oos = v.stock <= 0;
                return (
                  <button
                    key={v.sku}
                    type="button"
                    disabled={oos}
                    onClick={() => setSelectedSku(v.sku)}
                    className={`min-w-12 rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition ${
                      oos
                        ? "cursor-not-allowed border-[#E6DCD0] bg-[#F2EADF] text-[#9E9590] line-through"
                        : active
                        ? "border-[#3B1642] bg-[#3B1642] text-[#FBF7F0]"
                        : "border-[#E6DCD0] bg-white text-[#222222] hover:border-[#3B1642]"
                    }`}
                  >
                    {v.size}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs font-medium">
              {inStock ? (
                selectedVariant && selectedVariant.stock <= 5 ? (
                  <span className="text-[#C96E16]">Only {selectedVariant.stock} left in stock</span>
                ) : (
                  <span className="text-emerald-700">In Stock · Ready to dispatch</span>
                )
              ) : (
                <span className="text-rose-600">Currently out of stock</span>
              )}
            </p>
          </div>

          {/* Actions */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              disabled={!inStock || adding}
              onClick={() => handleAdd(false)}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#3B1642] px-6 py-3.5 text-sm font-semibold text-[#FBF7F0] shadow-editorial transition hover:bg-[#2A0E30] disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" />
              {adding ? "Adding..." : "Add to Cart"}
            </button>
            <button
              type="button"
              disabled={!inStock || adding}
              onClick={() => handleAdd(true)}
              className="flex flex-1 items-center justify-center rounded-full bg-[#E8892B] px-6 py-3.5 text-sm font-semibold text-[#2A0E30] shadow-editorial transition hover:bg-[#f29c44] disabled:opacity-50"
            >
              Buy Now
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product._id)}
              aria-label="Save to wishlist"
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border transition ${
                isWishlisted
                  ? "border-rose-300 bg-rose-50 text-rose-600"
                  : "border-[#E6DCD0] bg-white text-[#3B1642] hover:border-[#3B1642]"
              }`}
            >
              <Heart className={`h-5 w-5 ${isWishlisted ? "fill-rose-600" : ""}`} />
            </button>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-[#25D366]/60 bg-[#25D366]/10 px-6 py-3 text-sm font-semibold text-[#137A39] transition hover:bg-[#25D366]/20"
          >
            <MessageCircle className="h-4 w-4" />
            Order on WhatsApp (+91 8824638410)
          </a>

          {/* Pincode Checker */}
          <div className="mt-7 rounded-2xl border border-[#E6DCD0] bg-white p-5">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#3B1642]">
              <Truck className="h-4 w-4 text-[#E8892B]" />
              Check Delivery Pincode
            </p>
            <form onSubmit={checkPincode} className="mt-3 flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit pincode (e.g. 302029)"
                className="flex-1 rounded-full border border-[#E6DCD0] bg-[#FBF7F0] px-4 py-2 text-sm focus:border-[#3B1642] focus:outline-none"
              />
              <button
                type="submit"
                disabled={checkingPin}
                className="rounded-full bg-[#3B1642] px-5 py-2 text-xs font-semibold text-[#FBF7F0] transition hover:bg-[#2A0E30]"
              >
                {checkingPin ? "Checking..." : "Check"}
              </button>
            </form>
            {pincodeResult && (
              <p
                className={`mt-2.5 flex items-center gap-1.5 text-xs font-medium ${
                  pincodeResult.serviceable ? "text-emerald-700" : "text-rose-600"
                }`}
              >
                {pincodeResult.serviceable ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>
                  {pincodeResult.message}
                  {pincodeResult.serviceable && pincodeResult.codAvailable
                    ? " · Cash on Delivery available."
                    : ""}
                </span>
              </p>
            )}
          </div>

          {/* Description / Fabric / Care */}
          <div className="mt-7 space-y-4 border-t border-[#E6DCD0] pt-6 text-sm">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#3B1642]">Description</h2>
              <p className="mt-1.5 leading-relaxed text-[#5F5754]">
                {product.description || product.shortDescription}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E6DCD0] bg-white p-4 sm:grid-cols-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A807A]">Fabric</p>
                <p className="mt-0.5 text-[#222222]">{product.fabric || "See garment label"}</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A807A]">Care</p>
                <p className="mt-0.5 text-[#222222]">{product.careInstructions || "Gentle wash / Dry clean"}</p>
              </div>
              {product.fit && (
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A807A]">Fit</p>
                  <p className="mt-0.5 text-[#222222]">{product.fit}</p>
                </div>
              )}
              {product.occasion && (
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A807A]">Occasion</p>
                  <p className="mt-0.5 text-[#222222]">{product.occasion}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Verified Buyer Reviews */}
      <section className="mt-16 border-t border-[#E6DCD0] pt-12">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#3B1642] sm:text-3xl">
              Verified Buyer Reviews
            </h2>
            <p className="mt-1 text-xs text-[#5F5754]">
              Only customers who received this product can submit a review from My Orders.
            </p>
          </div>
          <Link
            href="/account/orders"
            className="text-xs font-semibold text-[#3B1642] underline underline-offset-4"
          >
            Purchased this item? Write a review →
          </Link>
        </div>

        {reviews.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {reviews.map((rev) => (
              <div key={rev._id} className="rounded-2xl border border-[#E6DCD0] bg-white p-5 shadow-editorial">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-[#E8892B]">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-[#E8892B]" />
                    ))}
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                    Verified Buyer
                  </span>
                </div>
                {rev.title && (
                  <h3 className="mt-2 font-semibold text-[#222222]">{rev.title}</h3>
                )}
                <p className="mt-1 text-sm leading-relaxed text-[#5F5754]">{rev.comment}</p>
                <p className="mt-3 text-xs text-[#8A807A]">
                  {rev.userName} · {formatDate(rev.createdAt)}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-[#D9CCBC] bg-white/80 p-8 text-center text-sm text-[#5F5754]">
            No verified buyer reviews yet for this product. We never display placeholder or invented ratings.
          </div>
        )}
      </section>

      {/* Image Zoom Lightbox */}
      {zoomed && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setZoomed(false)}
        >
          <button
            type="button"
            className="absolute top-4 right-4 rounded-full bg-white/20 p-2 text-white hover:bg-white/30"
            aria-label="Close zoom"
          >
            <X className="h-6 w-6" />
          </button>
          <div className="relative h-[85vh] w-full max-w-2xl">
            <Image
              src={images[activeImageIdx]?.url || images[0].url}
              alt={product.title}
              fill
              className="object-contain"
            />
          </div>
        </div>
      )}

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-editorial-lg">
            <div className="flex items-center justify-between border-b border-[#E6DCD0] pb-3">
              <h3 className="font-display text-xl font-semibold text-[#3B1642]">{guide.title}</h3>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E6DCD0] text-xs uppercase text-[#5F5754]">
                    {guide.headers.map((h) => (
                      <th key={h} className="px-3 py-2 font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2EADF]">
                  {guide.rows.map((row, idx) => (
                    <tr key={idx}>
                      {row.map((cell, ci) => (
                        <td key={ci} className={`px-3 py-2.5 ${ci === 0 ? "font-semibold text-[#3B1642]" : "text-[#423B39]"}`}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-xs text-[#8A807A]">
              Measurements are approximate garment guidelines. For personal sizing assistance, WhatsApp us at +91 8824638410.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
