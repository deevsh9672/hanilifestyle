import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { CATEGORY_TREE } from "@/lib/constants";

export function CategoryTiles() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8892B]">
            Shop By Department
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-[#3B1642] sm:text-4xl">
            Curated for Every Generation
          </h2>
        </div>
        <Link
          href="/shop"
          className="text-sm font-semibold text-[#3B1642] underline-offset-4 hover:underline"
        >
          View full catalogue →
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
        {CATEGORY_TREE.map((cat) => (
          <Link
            key={cat.slug}
            href={`/category/${cat.slug}`}
            className="group relative aspect-[3/4] overflow-hidden rounded-3xl bg-[#3B1642] shadow-editorial"
          >
            <Image
              src={cat.image}
              alt={`${cat.name}'s clothing collection at Hani Life Style`}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2A0E30]/90 via-[#2A0E30]/25 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-[#FBF7F0]">
              <div className="flex items-end justify-between gap-2">
                <div>
                  <h3 className="font-display text-3xl font-semibold">{cat.name}</h3>
                  <p className="mt-1.5 text-sm text-[#EDE5F0]">{cat.description}</p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E8892B] text-[#2A0E30] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="h-5 w-5" />
                </span>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {cat.subCategories.slice(0, 4).map((sub) => (
                  <span
                    key={sub.slug}
                    className="rounded-full border border-white/25 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-xs"
                  >
                    {sub.name}
                  </span>
                ))}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
