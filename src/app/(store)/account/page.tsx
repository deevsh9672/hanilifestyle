"use client";

import Link from "next/link";
import { Package, Heart, MapPin, RotateCcw } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

export default function AccountOverviewPage() {
  const { user, wishlistIds } = useStore();

  const tiles = [
    { href: "/account/orders", icon: Package, title: "My Orders", desc: "Track deliveries, download invoices & request returns" },
    { href: "/account/wishlist", icon: Heart, title: `Wishlist (${wishlistIds.length})`, desc: "Saved outfits ready to move to cart" },
    { href: "/account/addresses", icon: MapPin, title: "Saved Addresses", desc: "Manage multiple delivery addresses" },
    { href: "/account/returns", icon: RotateCcw, title: "Returns & Exchanges", desc: "Check status of cancel or exchange requests" },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-[#3B1642] p-7 text-[#FBF7F0] shadow-editorial">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8892B]">
          Member Dashboard
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold">
          Hello, {user?.name}
        </h1>
        <p className="mt-1 text-sm text-[#E9DFEC]">
          Manage your orders, addresses, wishlist, and verified buyer reviews in one place.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {tiles.map((t) => {
          const Icon = t.icon;
          return (
            <Link
              key={t.href}
              href={t.href}
              className="group rounded-2xl border border-[#E6DCD0] bg-white p-6 shadow-editorial transition hover:-translate-y-0.5 hover:border-[#3B1642]/40"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F3EDF5] text-[#3B1642] transition group-hover:bg-[#3B1642] group-hover:text-white">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-display text-xl font-semibold text-[#3B1642]">{t.title}</h2>
              <p className="mt-1 text-xs text-[#5F5754]">{t.desc}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
