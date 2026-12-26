import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { CATEGORY_TREE } from "@/lib/constants";

export function CategoryTiles() {
  return (
    <section className="bg-jaipur-weave py-14 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C96E16]">
              Shop By Department
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-[#3B1642] sm:text-4xl lg:text-[42px]">
              Curated for Every Generation
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-sm font-semibold text-[#3B1642] underline-offset-4 hover:text-[#C96E16] hover:underline"
          >
            View full catalogue (38 styles) →
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {CATEGORY_TREE.map((cat) => (
            <div
              key={cat.slug}
              className="card-luxury-hover group relative flex flex-col overflow-hidden rounded-[26px] border border-[#E6DCD0] bg-[#3B1642] shadow-editorial"
            >
              <Link href={`/category/${cat.slug}`} className="relative aspect-[3/4] w-full overflow-hidden">
                <Image
                  src={cat.image}
                  alt={`${cat.name}'s clothing collection at Hani Life Style`}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                />
                {/* Delicate couture inset border */}
                <div className="pointer-events-none absolute inset-3 rounded-[18px] border border-[#F6C875]/35 transition duration-500 group-hover:border-[#F6C875]/70" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1D0821]/95 via-[#2A0E30]/30 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 p-6 text-[#FBF7F0]">
                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#F6C875]">
                        {cat.subCategories.length} Sub-Categories
                      </span>
                      <h3 className="mt-1 font-display text-3xl font-semibold sm:text-4xl">{cat.name}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#EFE7F1] sm:text-sm">
                        {cat.description}
                      </p>
                    </div>
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F9CA72] to-[#E8892B] text-[#220926] shadow-lg transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">
                      <ArrowUpRight className="h-5 w-5" />
                    </span>
                  </div>
                </div>
              </Link>

              {/* Directly clickable quick sub-category links */}
              <div className="flex flex-wrap gap-1.5 border-t border-white/10 bg-[#2A0E30] p-4">
                {cat.subCategories.map((sub) => (
                  <Link
                    key={sub.slug}
                    href={`/category/${sub.slug}`}
                    className="rounded-full border border-white/20 bg-white/8 px-3 py-1 text-[11px] font-medium text-[#FBF7F0] transition hover:border-[#F6C875] hover:bg-[#E8892B] hover:text-[#220926]"
                  >
                    {sub.name}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
