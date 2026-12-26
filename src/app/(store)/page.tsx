import Link from "next/link";
import Image from "next/image";
import {
  Truck,
  ShieldCheck,
  RefreshCw,
  Sparkles,
  ArrowRight,
  Feather,
  Scissors,
  HeartHandshake,
  Snowflake,
} from "lucide-react";
import { HeroSlider } from "@/components/home/HeroSlider";
import { MarqueeTicker } from "@/components/home/MarqueeTicker";
import { CategoryTiles } from "@/components/home/CategoryTiles";
import { InteractiveShowcase } from "@/components/home/InteractiveShowcase";
import { CouponStrip } from "@/components/home/CouponStrip";
import { ScrollReveal } from "@/components/home/ScrollReveal";
import { StoreSection } from "@/components/home/StoreSection";
import { ProductCard } from "@/components/product/ProductCard";
import { getActiveBanners, queryProducts } from "@/lib/data-service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [banners, allProductsRes] = await Promise.all([
    getActiveBanners(),
    queryProducts({ limit: 48 }),
  ]);

  const allProducts = allProductsRes.products;
  const pickBySlugs = (slugs: string[]) =>
    slugs
      .map((s) => allProducts.find((p) => p.slug === s))
      .filter((p): p is (typeof allProducts)[number] => Boolean(p));

  // 4 distinct unique luxury photos (zero overlap with InteractiveShowcase!)
  const newArrivals = pickBySlugs([
    "high-rise-dark-indigo-wide-leg-jeans",
    "boys-casual-cotton-shirt-shorts-coord",
    "kids-fleece-lined-quilted-jacket",
    "royal-plum-silk-bandhgala-kurta-set",
  ]);

  // 4 more distinct unique luxury photos (zero overlap with Showcase & New Arrivals!)
  const bestSellers = pickBySlugs([
    "zari-embroidered-plum-festive-lehenga",
    "jaipur-block-print-cotton-kurti-palazzo-set",
    "sanganer-silk-festive-saree-zari-border",
    "warm-ochre-cotton-shirt",
  ]);

  return (
    <div>
      {/* 1. Full-Bleed Animated Hero Slider */}
      <HeroSlider banners={banners} />

      {/* 2. Animated Fashion Marquee Ribbon */}
      <MarqueeTicker />

      {/* 3. Trust Strip */}
      <section className="border-b border-[#E6DCD0] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-6 sm:px-6 lg:grid-cols-4">
          {[
            { icon: Truck, title: "Jaipur & All-India Shipping", desc: "Free delivery above ₹1,499" },
            { icon: ShieldCheck, title: "Secure Checkout", desc: "Razorpay UPI, Cards & COD" },
            { icon: RefreshCw, title: "7-Day Easy Exchange", desc: "Hassle-free size swaps" },
            { icon: Sparkles, title: "Sanganer, Jaipur Store", desc: "Men, Women & Kids in one place" },
          ].map((item) => (
            <div key={item.title} className="group flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F3EDF5] to-[#FDF1E3] text-[#3B1642] transition duration-300 group-hover:scale-105 group-hover:from-[#3B1642] group-hover:to-[#2A0E30] group-hover:text-[#F6C875] sm:h-11 sm:w-11">
                <item.icon className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[#222222] sm:text-sm">{item.title}</p>
                <p className="truncate text-[11px] text-[#5F5754] sm:text-xs">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Men / Women / Kids Luxury Department Tiles with Quick Sub-Category Links */}
      <CategoryTiles />

      {/* 5. Interactive Live Category Explorer (All 19 Sub-Categories Filterable!) */}
      <ScrollReveal>
        <InteractiveShowcase products={allProducts} />
      </ScrollReveal>

      {/* 6. Dual Editorial Lookbook Split: Festive & Wedding + Winter Edit */}
      <ScrollReveal className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:pb-20">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Festive & Wedding Primary Banner */}
          <div className="card-luxury-hover relative overflow-hidden rounded-[28px] bg-[#3B1642] shadow-editorial-lg lg:col-span-7">
            <div className="grid grid-cols-1 items-center sm:grid-cols-12">
              <div className="relative z-10 p-7 text-[#FBF7F0] sm:col-span-7 sm:p-10">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F6C875]/60 bg-[#E8892B]/20 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FDE0A4]">
                  <Sparkles className="h-3 w-3" />
                  Wedding & Festive Edit
                </span>
                <h2 className="mt-4 font-display text-3xl font-semibold leading-tight sm:text-4xl">
                  Dressed for Every Celebration
                </h2>
                <p className="mt-3 text-xs leading-relaxed text-[#E9DFEC] sm:text-sm">
                  Rich plum velvets, antique zari sarees, embroidered lehengas, and tailored bandhgalas crafted for family milestones.
                </p>
                <div className="mt-6 flex flex-wrap gap-2.5">
                  <Link
                    href="/shop?tag=wedding"
                    className="rounded-full bg-gradient-to-r from-[#F4B257] to-[#E8892B] px-5 py-2.5 text-xs font-bold text-[#220926] transition hover:brightness-105 sm:text-sm"
                  >
                    Shop Wedding Wear
                  </Link>
                  <Link
                    href="/shop?tag=festive"
                    className="rounded-full border border-white/40 px-5 py-2.5 text-xs font-semibold text-[#FBF7F0] transition hover:bg-white/15 sm:text-sm"
                  >
                    Festive Edit
                  </Link>
                </div>
              </div>
              <div className="relative min-h-[260px] w-full sm:col-span-5 sm:h-full sm:min-h-[340px]">
                <Image
                  src="/images/banner-wedding.jpg"
                  alt="Festive and wedding ethnic collection"
                  fill
                  sizes="(max-width: 1024px) 100vw, 35vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          {/* Winter Wear Split Card */}
          <Link
            href="/shop?tag=winter"
            className="card-luxury-hover group relative flex min-h-[300px] flex-col justify-end overflow-hidden rounded-[28px] bg-[#220926] p-7 text-[#FBF7F0] shadow-editorial-lg lg:col-span-5"
          >
            <Image
              src="/images/prod-winter.jpg"
              alt="Cozy winter wear collection for Men, Women & Kids"
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1D0821]/92 via-[#2A0E30]/35 to-transparent" />
            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/35 bg-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] backdrop-blur-xs">
                <Snowflake className="h-3 w-3 text-[#F6C875]" />
                Jaipur Winter Edit
              </span>
              <h3 className="mt-3 font-display text-2xl font-semibold sm:text-3xl">
                Warm Knits & Quilted Layers
              </h3>
              <p className="mt-1 text-xs text-[#E9DFEC] sm:text-sm">
                Sweaters, wool shawls & puffers for Men, Women & Kids →
              </p>
            </div>
          </Link>
        </div>
      </ScrollReveal>

      {/* 7. Signature Fabrics & Craft Strip */}
      <ScrollReveal className="border-y border-[#E6DCD0] bg-white py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C96E16]">
              Crafted With Care
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-[#3B1642] sm:text-4xl">
              Fabrics Your Family Loves to Wear
            </h2>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {[
              { icon: Feather, title: "Pure Combed Cotton", desc: "Breathable everyday kurtis, shirts & dresses made for Jaipur summers." },
              { icon: Sparkles, title: "Zari & Silk Blends", desc: "Lustrous sarees, lehengas & bandhgalas for auspicious occasions." },
              { icon: Scissors, title: "Modern Tailoring", desc: "Sharp chinos, stretch denim & office shirts with durable stitching." },
              { icon: HeartHandshake, title: "Skin-Safe Kids Muslin", desc: "Gentle flat-seam cottons & warm knits for infants, boys & girls." },
            ].map((item) => (
              <div
                key={item.title}
                className="card-luxury-hover rounded-2xl border border-[#E6DCD0] bg-[#FBF7F0]/60 p-5 text-center sm:p-6"
              >
                <div className="animate-soft-float mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#3B1642] text-[#F6C875] shadow-md">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-[#3B1642]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5F5754]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </ScrollReveal>

      {/* 8. New Arrivals */}
      <ScrollReveal className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C96E16]">
              Just In
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-[#3B1642] sm:text-4xl">
              Fresh New Arrivals
            </h2>
          </div>
          <Link
            href="/shop?tag=new-arrival"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B1642] hover:text-[#C96E16]"
          >
            Shop all new arrivals
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-4">
          {newArrivals.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
        <p className="mt-5 text-center text-xs text-[#8A807A]">
          Items tagged &ldquo;Sample&rdquo; are demonstration catalogue products with zero fabricated reviews or ratings.
        </p>
      </ScrollReveal>

      {/* 9. Best Sellers + Interactive Coupon Copy Banner */}
      <ScrollReveal className="bg-jaipur-weave border-y border-[#E6DCD0] py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C96E16]">
                Most Popular Picks
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[#3B1642] sm:text-4xl">
                Featured & Best Sellers
              </h2>
            </div>
            <Link
              href="/shop?tag=best-seller"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B1642] hover:text-[#C96E16]"
            >
              View featured
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-4">
            {bestSellers.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          {/* 1-Tap Copy Coupons */}
          <CouponStrip />
        </div>
      </ScrollReveal>

      {/* 10. Visit Our Store */}
      <StoreSection />
    </div>
  );
}
