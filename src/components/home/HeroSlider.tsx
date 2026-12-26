"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight, ArrowRight, Sparkles } from "lucide-react";
import type { BannerDTO } from "@/types";

export function HeroSlider({ banners }: { banners: BannerDTO[] }) {
  const [index, setIndex] = useState(0);
  const count = banners.length;

  useEffect(() => {
    if (count <= 1) return;
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, 6500);
    return () => clearInterval(id);
  }, [count]);

  if (!count) return null;

  const current = banners[index];

  return (
    <section className="relative overflow-hidden bg-[#2A0E30]">
      <div className="relative flex min-h-[400px] w-full items-center py-14 sm:min-h-[540px] sm:py-20 lg:min-h-[620px] xl:min-h-[680px]">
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
              className={`object-cover object-center ${
                i === index ? "animate-ken-burns" : ""
              }`}
            />
            {/* Rich multi-layer editorial scrim for crisp contrast */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#1D0821]/92 via-[#3B1642]/68 to-[#2A0E30]/18" />
            <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1D0821]/65 to-transparent" />
          </div>
        ))}

        {/* Content */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-16 lg:px-20">
          <div key={current._id} className="animate-fade-up max-w-2xl text-[#FBF7F0]">
            {current.badge && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F6C875]/60 bg-[#3B1642]/55 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FCE0A6] backdrop-blur-md sm:text-xs">
                <Sparkles className="h-3 w-3 text-[#E8892B]" />
                {current.badge}
              </span>
            )}
            <h1 className="mt-4 font-display text-[28px] font-semibold leading-[1.12] tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.28)] sm:mt-5 sm:text-5xl lg:text-6xl">
              {current.title}
            </h1>
            <p className="mt-3 max-w-xl text-xs leading-relaxed text-[#F2EAF4] sm:mt-4 sm:text-base lg:text-lg">
              {current.subtitle}
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5 sm:mt-8 sm:gap-3">
              <Link
                href={current.ctaLink}
                className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#F4B257] via-[#E8892B] to-[#D6761A] px-5 py-2.5 text-xs font-bold text-[#220926] shadow-[0_10px_28px_-8px_rgba(232,137,43,0.6)] transition duration-300 hover:-translate-y-0.5 hover:brightness-105 sm:px-7 sm:py-3.5 sm:text-sm"
              >
                {current.ctaText}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center rounded-full border border-[#FBF7F0]/50 bg-white/10 px-5 py-2.5 text-xs font-semibold text-[#FBF7F0] backdrop-blur-md transition duration-300 hover:-translate-y-0.5 hover:border-[#F6C875] hover:bg-white/20 sm:px-7 sm:py-3.5 sm:text-sm"
              >
                Explore All Styles
              </Link>
            </div>
          </div>
        </div>

        {/* Slider arrows */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev - 1 + count) % count)}
              aria-label="Previous slide"
              className="absolute top-1/2 left-4 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#F6C875]/35 bg-[#220926]/55 text-[#FBF7F0] backdrop-blur-md transition hover:scale-105 hover:bg-[#3B1642] sm:flex"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % count)}
              aria-label="Next slide"
              className="absolute top-1/2 right-4 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#F6C875]/35 bg-[#220926]/55 text-[#FBF7F0] backdrop-blur-md transition hover:scale-105 hover:bg-[#3B1642] sm:flex"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <div className="absolute right-0 bottom-4 left-0 z-20 flex items-center justify-center gap-2 sm:bottom-6">
              {banners.map((b, i) => (
                <button
                  key={b._id}
                  type="button"
                  aria-label={`Go to slide ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i === index
                      ? "w-9 bg-gradient-to-r from-[#F9CA72] to-[#E8892B]"
                      : "w-2 bg-white/45 hover:bg-white/80"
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
