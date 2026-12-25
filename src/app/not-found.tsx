import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-[#FBF7F0] px-4 py-20 text-center">
      <span className="rounded-full border border-[#E8892B]/50 bg-[#FDF1E3] px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#C96E16]">
        Error 404
      </span>
      <h1 className="mt-5 font-display text-5xl font-semibold text-[#3B1642] sm:text-6xl">
        Page Not Found
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-[#5F5754] sm:text-base">
        The piece or page you are looking for may have moved or sold out. Explore our latest family collection instead.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-[#3B1642] px-6 py-3 text-sm font-semibold text-[#FBF7F0] transition hover:bg-[#2A0E30]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 rounded-full border border-[#3B1642]/25 bg-white px-6 py-3 text-sm font-semibold text-[#3B1642] transition hover:bg-[#F3EDF5]"
        >
          <Search className="h-4 w-4" />
          Explore Catalogue
        </Link>
      </div>
    </div>
  );
}
