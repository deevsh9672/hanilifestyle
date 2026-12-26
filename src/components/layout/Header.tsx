"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  ChevronDown,
  Phone,
  MapPin,
} from "lucide-react";
import { BRAND, CATEGORY_TREE } from "@/lib/constants";
import { formatINR } from "@/lib/format";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useStore } from "@/components/providers/StoreProvider";

interface SearchSuggestion {
  title: string;
  slug: string;
  categoryName: string;
  minPrice: number;
  image: string;
}

export function Header() {
  const router = useRouter();
  const { user, cartCount, wishlistIds } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [searching, setSearching] = useState(false);
  const [mounted, setMounted] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/products/suggestions?q=${encodeURIComponent(trimmed)}`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.suggestions ?? []);
        }
      } catch {
        // silent fallback
      } finally {
        setSearching(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/shop");
  }

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#E6DCD0] bg-[#FBF7F0]/95 backdrop-blur-md">
      {/* Top Announcement Bar */}
      <div className="bg-[#3B1642] text-[#FBF7F0]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-1.5 text-[11px] sm:px-6 sm:py-2 sm:text-xs">
          <p className="flex min-w-0 items-center gap-1 font-medium tracking-wide sm:gap-1.5">
            <MapPin className="h-3 w-3 shrink-0 text-[#E8892B] sm:h-3.5 sm:w-3.5" />
            <span className="truncate">{BRAND.locationShort}</span>
            <span className="hidden text-[#E8892B] sm:inline">·</span>
            <span className="hidden sm:inline">{BRAND.tagline}</span>
          </p>
          <a
            href={BRAND.phoneHref}
            className="inline-flex shrink-0 items-center gap-1 font-medium text-[#FBF7F0] transition hover:text-[#E8892B] sm:gap-1.5"
          >
            <Phone className="h-3 w-3 text-[#E8892B] sm:h-3.5 sm:w-3.5" />
            <span>{BRAND.phoneDisplay}</span>
          </a>
        </div>
      </div>

      {/* Main Nav Row */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:h-[74px] sm:gap-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="shrink-0 rounded-lg p-1.5 text-[#222222] transition hover:bg-[#F2EADF] sm:p-2 lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <BrandLogo />
        </div>

        {/* Desktop Category Mega Menu */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main categories">
          {CATEGORY_TREE.map((cat) => (
            <div
              key={cat.slug}
              className="relative"
              onMouseEnter={() => setActiveDropdown(cat.slug)}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <Link
                href={`/category/${cat.slug}`}
                className="inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium text-[#222222] transition hover:bg-[#F3EDF5] hover:text-[#3B1642]"
              >
                {cat.name}
                <ChevronDown className="h-3.5 w-3.5 opacity-60" />
              </Link>
              {activeDropdown === cat.slug && (
                <div className="absolute top-full left-0 w-64 pt-2">
                  <div className="rounded-2xl border border-[#E6DCD0] bg-white p-3 shadow-editorial-lg">
                    <Link
                      href={`/category/${cat.slug}`}
                      className="mb-2 block rounded-xl bg-[#FBF7F0] px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[#3B1642] hover:bg-[#F3EDF5]"
                    >
                      All {cat.name}&apos;s Wear →
                    </Link>
                    <ul className="space-y-0.5">
                      {cat.subCategories.map((sub) => (
                        <li key={sub.slug}>
                          <Link
                            href={`/category/${sub.slug}`}
                            className="block rounded-lg px-3 py-2 text-sm text-[#222222] transition hover:bg-[#FBF7F0] hover:text-[#3B1642]"
                          >
                            {sub.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          ))}
          <Link
            href="/shop?tag=festive"
            className="rounded-full px-3.5 py-2 text-sm font-medium text-[#222222] transition hover:bg-[#F3EDF5] hover:text-[#3B1642]"
          >
            Festive
          </Link>
          <Link
            href="/shop?tag=offer"
            className="rounded-full px-3.5 py-2 text-sm font-semibold text-[#C96E16] transition hover:bg-[#FDF1E3]"
          >
            Offers
          </Link>
        </nav>

        {/* Desktop Search + Icons */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div ref={searchRef} className="relative hidden md:block">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5F5754]" />
              <input
                type="search"
                value={query}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Search kurtis, shirts, kids..."
                className="w-52 rounded-full border border-[#E6DCD0] bg-white py-2 pr-4 pl-10 text-sm text-[#222222] placeholder:text-[#8A807A] transition focus:w-64 focus:border-[#3B1642] focus:outline-none lg:w-60 lg:focus:w-72"
              />
            </form>

            {searchOpen && query.trim().length >= 2 && (
              <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-[#E6DCD0] bg-white shadow-editorial-lg">
                {searching ? (
                  <p className="p-4 text-center text-xs text-[#5F5754]">Searching collection...</p>
                ) : suggestions.length > 0 ? (
                  <ul className="divide-y divide-[#F2EADF]">
                    {suggestions.map((item) => (
                      <li key={item.slug}>
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center gap-3 p-3 transition hover:bg-[#FBF7F0]"
                        >
                          <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-lg bg-[#F2EADF]">
                            <Image
                              src={item.image}
                              alt={item.title}
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-[#222222]">{item.title}</p>
                            <p className="text-xs text-[#5F5754]">
                              {item.categoryName} · {formatINR(item.minPrice)}
                            </p>
                          </div>
                        </Link>
                      </li>
                    ))}
                    <li className="bg-[#FBF7F0] p-2.5 text-center">
                      <button
                        type="button"
                        onClick={handleSearchSubmit}
                        className="text-xs font-semibold text-[#3B1642] hover:underline"
                      >
                        View all results for &ldquo;{query.trim()}&rdquo; →
                      </button>
                    </li>
                  </ul>
                ) : (
                  <p className="p-4 text-center text-xs text-[#5F5754]">
                    No products matched &ldquo;{query.trim()}&rdquo;.
                  </p>
                )}
              </div>
            )}
          </div>

          <Link
            href="/account/wishlist"
            className="relative hidden rounded-full p-2.5 text-[#222222] transition hover:bg-[#F3EDF5] hover:text-[#3B1642] sm:inline-flex"
            aria-label="Wishlist"
          >
            <Heart className="h-5 w-5" />
            {wishlistIds.length > 0 && (
              <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E8892B] px-1 text-[10px] font-bold text-white">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            className="relative inline-flex rounded-full p-2.5 text-[#222222] transition hover:bg-[#F3EDF5] hover:text-[#3B1642]"
            aria-label="Shopping cart"
          >
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#3B1642] px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          <Link
            href={user ? "/account" : "/login"}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DCD0] bg-white px-3 py-2 text-xs font-semibold text-[#3B1642] transition hover:border-[#3B1642] hover:bg-[#F3EDF5] sm:text-sm"
          >
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">{user ? user.name.split(" ")[0] : "Login"}</span>
          </Link>
        </div>
      </div>

      {/* Mobile Drawer rendered via portal so sticky backdrop-blur header never clips it */}
      {mounted &&
        mobileMenuOpen &&
        createPortal(
          <div className="fixed inset-0 z-[100] flex lg:hidden">
            <div
              className="fixed inset-0 bg-[#1B061F]/60 backdrop-blur-xs transition-opacity"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside className="animate-drawer-in relative z-10 flex h-[100dvh] w-[82vw] max-w-xs flex-col bg-[#FBF7F0] shadow-editorial-lg">
              <div className="flex shrink-0 items-center justify-between border-b border-[#E6DCD0] bg-white px-5 py-4">
                <BrandLogo compact size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-full bg-[#F3EDF5] p-2 text-[#3B1642] transition hover:bg-[#3B1642] hover:text-white"
                  aria-label="Close menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4">
                <form onSubmit={handleSearchSubmit} className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5F5754]" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search kurtis, shirts, kids..."
                    className="w-full rounded-full border border-[#E6DCD0] bg-white py-2.5 pr-4 pl-10 text-sm focus:border-[#3B1642] focus:outline-none"
                  />
                </form>

                <div className="mt-5 space-y-4">
                  {CATEGORY_TREE.map((cat) => (
                    <div key={cat.slug} className="border-b border-[#E6DCD0] pb-3.5">
                      <Link
                        href={`/category/${cat.slug}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center justify-between font-display text-lg font-semibold text-[#3B1642]"
                      >
                        <span>{cat.name}</span>
                        <span className="text-xs font-sans font-semibold text-[#E8892B]">All →</span>
                      </Link>
                      <div className="mt-2 grid grid-cols-2 gap-1.5">
                        {cat.subCategories.map((sub) => (
                          <Link
                            key={sub.slug}
                            href={`/category/${sub.slug}`}
                            onClick={() => setMobileMenuOpen(false)}
                            className="rounded-xl border border-[#E6DCD0]/70 bg-white px-2.5 py-2 text-xs font-medium text-[#3B3330] transition hover:border-[#3B1642] hover:text-[#3B1642]"
                          >
                            {sub.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                  <div className="flex flex-col gap-1.5 pt-1 text-sm font-medium">
                    <Link href="/shop?tag=festive" onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-2 py-2 text-[#222222] hover:bg-white">
                      Festive & Wedding Edit
                    </Link>
                    <Link href="/shop?tag=winter" onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-2 py-2 text-[#222222] hover:bg-white">
                      Winter Collection
                    </Link>
                    <Link href="/shop?tag=offer" onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-2 py-2 font-semibold text-[#C96E16] hover:bg-[#FDF1E3]">
                      Offers & Coupons
                    </Link>
                    <Link href="/about" onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-2 py-2 text-[#222222] hover:bg-white">
                      About Hani Life Style
                    </Link>
                    <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-2 py-2 text-[#222222] hover:bg-white">
                      Contact & Store Map
                    </Link>
                    <Link href="/admin" onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-2 py-2 text-xs text-[#5F5754] hover:bg-white">
                      Admin / Staff Portal →
                    </Link>
                  </div>
                </div>
              </div>

              <div className="shrink-0 border-t border-[#E6DCD0] bg-[#3B1642] px-5 py-3 text-xs text-[#FBF7F0]">
                <p className="font-semibold text-[#F5C575]">{BRAND.locationShort}</p>
                <a href={BRAND.phoneHref} className="mt-0.5 block opacity-90 hover:opacity-100">
                  Call / WhatsApp: {BRAND.phoneDisplay}
                </a>
              </div>
            </aside>
          </div>,
          document.body
        )}
    </header>
  );
}
