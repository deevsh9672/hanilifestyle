import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  title: "About Us — Family Clothing Store in Sanganer Jaipur",
  description:
    "Learn about Hani Life Style, a family clothing store in Sanganer, Jaipur offering ethnic wear, casuals, and seasonal apparel for Men, Women, and Kids.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8892B]">
        Our Story
      </p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-[#3B1642] sm:text-5xl">
        About {BRAND.name}
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#5F5754]">
        Rooted in the textile heart of Sanganer, Jaipur, {BRAND.name} brings thoughtfully selected clothing for the entire family — balancing festive elegance, durable everyday fabrics, and fair pricing.
      </p>

      <div className="relative mt-10 aspect-[16/9] overflow-hidden rounded-3xl border border-[#E6DCD0] shadow-editorial">
        <Image
          src="/images/hero-sanganer.jpg"
          alt="Sanganer Jaipur textile heritage"
          fill
          className="object-cover"
        />
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
        {[
          {
            title: "Men, Women & Kids",
            desc: "From casual cotton shirts and breathable kurtis to festive sarees, lehengas, and comfortable kids' sets.",
          },
          {
            title: "Sanganer, Jaipur Roots",
            desc: "Proudly serving families in Sanganer and across Jaipur — both inside our store and online with fast dispatch.",
          },
          {
            title: "Transparent & Fair",
            desc: "Clear MRP and selling prices, verified-buyer reviews only, honest stock tracking, and easy 7-day exchanges.",
          },
        ].map((card) => (
          <div key={card.title} className="rounded-2xl border border-[#E6DCD0] bg-white p-6 shadow-editorial">
            <h2 className="font-display text-xl font-semibold text-[#3B1642]">{card.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5F5754]">{card.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-3xl bg-[#3B1642] p-8 text-[#FBF7F0] sm:flex sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold">Visit Us in Sanganer Today</h2>
          <p className="mt-1 text-sm text-[#E9DFEC]">{BRAND.hours} · {BRAND.phoneDisplay}</p>
        </div>
        <Link
          href="/contact"
          className="mt-4 inline-flex rounded-full bg-[#E8892B] px-6 py-3 text-sm font-semibold text-[#2A0E30] transition hover:bg-[#f29c44] sm:mt-0"
        >
          View Store Map
        </Link>
      </div>
    </div>
  );
}
