"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import type { BannerDTO } from "@/types";

export function HeroSlider({ banners }: { banners: BannerDTO[] }) {
  const [index, setIndex] = useState(0);
  const count = banners.length;

  useEffect(() => {
    if (count <= 1) return;
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, 6000);
    return () => clearInterval(id);
  }, [count]);

  if (!count) return null;

  const current = banners[index];

  return (
    <section className="relative overflow-hidden bg-[#2A0E30]">
      <div className="relative h-[470px] w-full sm:h-[560px] lg:h-[620px] xl:h-[680px]">
        {banners.map((banner, i) => (
          <div
            key={banner._id}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              i === index ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            <Image
              src={banner.desktopImage.url}
              alt={banner.title}
              fill
              priority={i === 0}
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#2A0E30]/90 via-[#3B1642]/65 to-[#2A0E30]/20" />
          </div>
        ))}

        {/* Content */}
        <div className="relative z-10 mx-auto flex h-full max-w-7xl items-center px-5 sm:px-16 lg:px-20">
          <div key={current._id} className="animate-fade-up max-w-2xl text-[#FBF7F0]">
            {current.badge && (
              <span className="inline-flex items-center rounded-full border border-[#E8892B]/60 bg-[#E8892B]/20 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#FBD3A4] backdrop-blur-xs sm:px-4 sm:py-1.5 sm:text-xs sm:tracking-[0.18em]">
                {current.badge}
              </span>
            )}
            <h1 className="mt-4 font-display text-[28px] font-semibold leading-[1.12] tracking-tight sm:mt-5 sm:text-5xl lg:text-6xl">
              {current.title}
            </h1>
            <p className="mt-3 max-w-xl text-xs leading-relaxed text-[#EFE7F1] sm:mt-4 sm:text-base lg:text-lg">
              {current.subtitle}
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5 sm:mt-8 sm:gap-3">
              <Link
                href={current.ctaLink}
                className="inline-flex items-center gap-2 rounded-full bg-[#E8892B] px-5 py-2.5 text-xs font-semibold text-[#2A0E30] shadow-editorial-lg transition hover:bg-[#f29c44] sm:px-7 sm:py-3.5 sm:text-sm"
              >
                {current.ctaText}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center rounded-full border border-[#FBF7F0]/45 bg-white/10 px-5 py-2.5 text-xs font-semibold text-[#FBF7F0] backdrop-blur-xs transition hover:bg-white/20 sm:px-7 sm:py-3.5 sm:text-sm"
              >
                Browse All Styles
              </Link>
            </div>
          </div>
        </div>

        {/* Slider controls */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev - 1 + count) % count)}
              aria-label="Previous slide"
              className="absolute top-1/2 left-4 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#2A0E30]/50 text-white backdrop-blur-xs transition hover:bg-[#3B1642] sm:flex"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % count)}
              aria-label="Next slide"
              className="absolute top-1/2 right-4 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#2A0E30]/50 text-white backdrop-blur-xs transition hover:bg-[#3B1642] sm:flex"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <div className="absolute right-0 bottom-6 left-0 z-20 flex items-center justify-center gap-2">
              {banners.map((b, i) => (
                <button
                  key={b._id}
                  type="button"
                  aria-label={`Go to slide ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={`h-2 rounded-full transition-all ${
                    i === index ? "w-8 bg-[#E8892B]" : "w-2 bg-white/50 hover:bg-white/80"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
