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
  Sparkles,
  MessageCircle,
  ArrowRight,
  Clock,
} from "lucide-react";
import { BRAND, CATEGORY_TREE } from "@/lib/constants";
import { buildWhatsAppUrl, formatINR } from "@/lib/format";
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
  const [scrolled, setScrolled] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 24);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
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
    <header
      className={`no-print sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "border-b border-[#E8892B]/35 bg-[#FBF7F0]/95 shadow-[0_12px_34px_-18px_rgba(59,22,66,0.38)] backdrop-blur-xl"
          : "border-b border-[#E6DCD0] bg-[#FBF7F0]/92 backdrop-blur-lg"
      }`}
    >
      {/* Top Jewel-Toned Velvet Ribbon */}
      <div className="border-b border-[#E8892B]/35 bg-gradient-to-r from-[#1D0821] via-[#3B1642] to-[#1D0821] text-[#FBF7F0]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-1.5 text-[11px] sm:px-6">
          <div className="flex min-w-0 items-center gap-2 font-medium tracking-wide">
            <span className="inline-flex min-w-0 items-center gap-1">
              <MapPin className="h-3 w-3 shrink-0 text-[#F6C875]" />
              <span className="truncate">{BRAND.locationShort}</span>
            </span>
            <span className="hidden h-1 w-1 rotate-45 bg-[#E8892B] sm:inline-block" />
            <span className="hidden items-center gap-1 text-[#F4D99E] md:inline-flex">
              <Clock className="h-3 w-3" />
              10:30 AM – 9:30 PM
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={buildWhatsAppUrl("Hello Hani Life Style, I'd like help choosing an outfit!")}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1 rounded-full border border-[#F6C875]/35 bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#FDE4B0] transition hover:bg-[#E8892B] hover:text-[#220926] sm:inline-flex"
            >
              <MessageCircle className="h-3 w-3" />
              WhatsApp
            </a>
            <a
              href={BRAND.phoneHref}
              className="inline-flex items-center gap-1 font-semibold text-[#FBF7F0] transition hover:text-[#F6C875]"
            >
              <Phone className="h-3 w-3 text-[#E8892B]" />
              <span>{BRAND.phoneDisplay}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Luxury Header Row */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:h-[78px] sm:gap-4 sm:px-6">
        {/* Left: Mobile Menu + 3D HLS Crest Logo */}
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="shrink-0 rounded-full border border-[#E6DCD0] bg-white p-2 text-[#3B1642] shadow-xs transition hover:border-[#3B1642] hover:bg-[#3B1642] hover:text-[#FBF7F0] lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-4.5 w-4.5" />
          </button>
          <BrandLogo />
        </div>

        {/* Center: Sculpted Floating Pill Navigation Capsule with Visual Mega-Menus */}
        <nav
          aria-label="Main categories"
          className="hidden items-center gap-0.5 rounded-full border border-[#E4D7C8] bg-white/90 px-2 py-1.5 shadow-[0_8px_24px_-14px_rgba(59,22,66,0.28)] backdrop-blur-md lg:flex"
        >
          {CATEGORY_TREE.map((cat) => (
            <div
              key={cat.slug}
              className="relative"
              onMouseEnter={() => setActiveDropdown(cat.slug)}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <Link
                href={`/category/${cat.slug}`}
                className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-all duration-200 ${
                  activeDropdown === cat.slug
                    ? "bg-[#3B1642] text-[#FBF7F0] shadow-xs"
                    : "text-[#2A1B2E] hover:bg-[#F3EDF5] hover:text-[#3B1642]"
                }`}
              >
                {cat.name}
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    activeDropdown === cat.slug ? "rotate-180 opacity-90" : "opacity-55"
                  }`}
                />
              </Link>

              {/* Rich Visual Mega-Menu Dropdown */}
              {activeDropdown === cat.slug && (
                <div className="absolute top-full left-1/2 w-[460px] -translate-x-1/2 pt-3">
                  <div className="grid grid-cols-12 overflow-hidden rounded-3xl border border-[#E6DCD0] bg-white shadow-[0_24px_55px_-18px_rgba(59,22,66,0.3)]">
                    {/* Preview Image Column */}
                    <Link
                      href={`/category/${cat.slug}`}
                      onClick={() => setActiveDropdown(null)}
                      className="group relative col-span-5 min-h-[240px] overflow-hidden bg-[#3B1642]"
                    >
                      <Image
                        src={cat.image}
                        alt={cat.name}
                        fill
                        sizes="200px"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1D0821]/90 via-[#2A0E30]/20 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-4 text-[#FBF7F0]">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F6C875]">
                          Department
                        </p>
                        <p className="font-display text-2xl font-semibold">{cat.name}</p>
                        <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#FDE3AA]">
                          Shop All <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </Link>

                    {/* Sub-categories Grid Column */}
                    <div className="col-span-7 flex flex-col justify-between p-4">
                      <div>
                        <p className="px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#C96E16]">
                          Explore {cat.name}
                        </p>
                        <ul className="mt-2 grid grid-cols-1 gap-0.5">
                          {cat.subCategories.map((sub) => (
                            <li key={sub.slug}>
                              <Link
                                href={`/category/${sub.slug}`}
                                onClick={() => setActiveDropdown(null)}
                                className="flex items-center justify-between rounded-xl px-2.5 py-1.5 text-sm font-medium text-[#222222] transition hover:bg-[#FBF7F0] hover:text-[#3B1642]"
                              >
                                <span>{sub.name}</span>
                                <span className="text-xs text-[#E8892B] opacity-0 transition group-hover:opacity-100">
                                  →
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <Link
                        href={`/category/${cat.slug}`}
                        onClick={() => setActiveDropdown(null)}
                        className="mt-3 block rounded-xl bg-[#F3EDF5] px-3 py-2 text-center text-xs font-bold text-[#3B1642] transition hover:bg-[#3B1642] hover:text-white"
                      >
                        View All {cat.name}&apos;s Wear →
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}

          <span className="mx-1 h-4 w-px bg-[#E6DCD0]" aria-hidden="true" />

          <Link
            href="/shop?tag=festive"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold text-[#2A1B2E] transition hover:bg-[#F3EDF5] hover:text-[#3B1642]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#E8892B]" />
            Festive
          </Link>

          <Link
            href="/shop?tag=offer"
            className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#FDF1E3] to-[#F9E3C6] px-3.5 py-1.5 text-[13px] font-bold text-[#A6530A] ring-1 ring-[#E8892B]/35 transition hover:from-[#F4B257] hover:to-[#E8892B] hover:text-[#220926]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Offers
          </Link>
        </nav>

        {/* Right: Search + Icon Dock + Plum Login Capsule */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <div ref={searchRef} className="relative hidden md:block">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-[#7B6980]" />
              <input
                type="search"
                value={query}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Search styles..."
                className="w-40 rounded-full border border-[#E4D7C8] bg-white/95 py-2 pr-3.5 pl-9 text-xs text-[#222222] placeholder:text-[#8A807A] shadow-xs transition-all duration-300 focus:w-56 focus:border-[#3B1642] focus:outline-none lg:w-44 xl:w-56 xl:focus:w-64"
              />
            </form>

            {searchOpen && query.trim().length >= 2 && (
              <div className="absolute right-0 mt-2.5 w-80 overflow-hidden rounded-3xl border border-[#E6DCD0] bg-white shadow-[0_24px_50px_-18px_rgba(59,22,66,0.3)]">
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
            className="relative hidden h-10 w-10 items-center justify-center rounded-full border border-[#E4D7C8] bg-white text-[#3B1642] shadow-xs transition hover:border-[#E8892B] hover:bg-[#FDF1E3] sm:inline-flex"
            aria-label="Wishlist"
          >
            <Heart className="h-4.5 w-4.5" />
            {wishlistIds.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#E8892B] px-1 text-[10px] font-bold text-white shadow-xs">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E4D7C8] bg-white text-[#3B1642] shadow-xs transition hover:border-[#3B1642] hover:bg-[#F3EDF5] sm:h-10 sm:w-10"
            aria-label="Shopping cart"
          >
            <ShoppingBag className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-gradient-to-br from-[#F4B257] to-[#E8892B] px-1 text-[10px] font-bold text-[#220926] shadow-xs">
                {cartCount}
              </span>
            )}
          </Link>

          <Link
            href={user ? "/account" : "/login"}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#3B1642] to-[#562260] px-3 text-xs font-semibold text-[#FBF7F0] shadow-[0_8px_18px_-8px_rgba(59,22,66,0.55)] transition hover:brightness-110 sm:h-10 sm:px-4 sm:text-sm"
          >
            <User className="h-3.5 w-3.5 text-[#F6C875] sm:h-4 sm:w-4" />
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
