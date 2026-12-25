import Link from "next/link";
import Image from "next/image";
import { Truck, ShieldCheck, RefreshCw, Sparkles, ArrowRight, Tag } from "lucide-react";
import { HeroSlider } from "@/components/home/HeroSlider";
import { CategoryTiles } from "@/components/home/CategoryTiles";
import { StoreSection } from "@/components/home/StoreSection";
import { ProductCard } from "@/components/product/ProductCard";
import { getActiveBanners, queryProducts } from "@/lib/data-service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [banners, newArrivalsRes, bestSellersRes, offersRes] = await Promise.all([
    getActiveBanners(),
    queryProducts({ tag: "new-arrival", limit: 4 }),
    queryProducts({ tag: "best-seller", limit: 4 }),
    queryProducts({ tag: "offer", limit: 4 }),
  ]);

  return (
    <div>
      {/* 1. Hero Slider */}
      <HeroSlider banners={banners} />

      {/* Trust Strip */}
      <section className="border-b border-[#E6DCD0] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-5 sm:px-6 lg:grid-cols-4">
          {[
            { icon: Truck, title: "Jaipur & All-India Shipping", desc: "Free delivery above ₹1,499" },
            { icon: ShieldCheck, title: "Secure Payments", desc: "UPI, Cards, Net Banking & COD" },
            { icon: RefreshCw, title: "7-Day Easy Exchange", desc: "Hassle-free size swaps" },
            { icon: Sparkles, title: "Sanganer, Jaipur Store", desc: "Men, Women & Kids under one roof" },
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F3EDF5] text-[#3B1642]">
                <item.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#222222] sm:text-sm">{item.title}</p>
                <p className="text-[11px] text-[#5F5754] sm:text-xs">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Men / Women / Kids Tiles */}
      <CategoryTiles />

      {/* 3. New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:pb-20">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8892B]">
              Just Arrived
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-[#3B1642] sm:text-4xl">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/shop?tag=new-arrival"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B1642] hover:underline"
          >
            Shop all new arrivals <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {newArrivalsRes.products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
        {newArrivalsRes.products.some((p) => p.isSample) && (
          <p className="mt-4 text-center text-xs text-[#8A807A]">
            Products marked &ldquo;Sample&rdquo; are demonstration catalogue items. Zero reviews or ratings are fabricated.
          </p>
        )}
      </section>

      {/* 4. Festive & Wedding Collection Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:pb-20">
        <div className="relative overflow-hidden rounded-3xl bg-[#3B1642] shadow-editorial-lg">
          <div className="grid grid-cols-1 items-center lg:grid-cols-12">
            <div className="relative z-10 p-8 text-[#FBF7F0] sm:p-12 lg:col-span-6 lg:p-16">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8892B]/60 bg-[#E8892B]/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#FBD3A4]">
                <Sparkles className="h-3.5 w-3.5" />
                Festive & Wedding Edit
              </span>
              <h2 className="mt-4 font-display text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">
                Dressed for Every Celebration
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#E9DFEC] sm:text-base">
                Rich plum velvets, shimmering zari borders, silk sarees, embroidered lehengas, and sharp bandhgalas crafted for weddings, festivals, and family milestones.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/shop?tag=wedding"
                  className="rounded-full bg-[#E8892B] px-6 py-3 text-sm font-semibold text-[#2A0E30] transition hover:bg-[#f29c44]"
                >
                  Shop Wedding Wear
                </Link>
                <Link
                  href="/shop?tag=festive"
                  className="rounded-full border border-white/40 px-6 py-3 text-sm font-semibold text-[#FBF7F0] transition hover:bg-white/15"
                >
                  Festive Collection
                </Link>
              </div>
            </div>
            <div className="relative min-h-[280px] w-full sm:min-h-[360px] lg:col-span-6 lg:h-full">
              <Image
                src="/images/banner-wedding.jpg"
                alt="Festive and wedding ethnic collection at Hani Life Style"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. Best Sellers */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:pb-20">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8892B]">
              Most Loved Styles
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-[#3B1642] sm:text-4xl">
              Featured & Best Sellers
            </h2>
          </div>
          <Link
            href="/shop?tag=best-seller"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B1642] hover:underline"
          >
            Explore all featured <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {bestSellersRes.products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. Offers Section */}
      <section className="border-y border-[#E6DCD0] bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-4 rounded-3xl bg-[#FDF1E3] p-6 sm:flex-row sm:items-center sm:p-10">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#C96E16]">
                <Tag className="h-3.5 w-3.5" />
                Seasonal Value Picks
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[#3B1642] sm:text-4xl">
                Special Family Offers
              </h2>
              <p className="mt-2 text-sm text-[#5F5754]">
                Use coupon code <strong className="text-[#3B1642]">HANI10</strong> for 10% off orders above ₹1,999 (seeded sample coupon).
              </p>
            </div>
            <Link
              href="/shop?tag=offer"
              className="shrink-0 rounded-full bg-[#3B1642] px-6 py-3 text-sm font-semibold text-[#FBF7F0] transition hover:bg-[#2A0E30]"
            >
              Shop All Offers
            </Link>
          </div>
          {offersRes.products.length > 0 && (
            <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {offersRes.products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 7. Visit Our Store */}
      <StoreSection />
    </div>
  );
}
