"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { User, MapPin, Heart, Package, RotateCcw, LogOut } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

const NAV_ITEMS = [
  { href: "/account", label: "Overview", icon: User, exact: true },
  { href: "/account/orders", label: "My Orders", icon: Package },
  { href: "/account/wishlist", label: "Wishlist", icon: Heart },
  { href: "/account/addresses", label: "Saved Addresses", icon: MapPin },
  { href: "/account/returns", label: "Returns & Exchanges", icon: RotateCcw },
  { href: "/account/profile", label: "Profile Settings", icon: User },
];

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, authLoading, refreshAuth, refreshWishlist, toast } = useStore();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    await Promise.all([refreshAuth(), refreshWishlist()]);
    toast("Signed out", "info");
    router.push("/");
  }

  if (authLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="skeleton-shimmer h-64 rounded-3xl" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="rounded-3xl border border-[#E6DCD0] bg-white p-8 shadow-editorial">
          <h1 className="font-display text-3xl font-semibold text-[#3B1642]">My Account</h1>
          <p className="mt-2 text-sm text-[#5F5754]">
            Sign in to view your orders, wishlist, saved addresses, and download invoices.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/login?next=/account" className="rounded-full bg-[#3B1642] px-6 py-2.5 text-sm font-semibold text-white">
              Sign In
            </Link>
            <Link href="/signup" className="rounded-full border border-[#3B1642]/30 px-6 py-2.5 text-sm font-semibold text-[#3B1642]">
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Mobile Horizontal Pill Nav */}
        <div className="no-print lg:hidden">
          <div className="mb-3 flex items-center justify-between rounded-2xl border border-[#E6DCD0] bg-white px-4 py-3 shadow-editorial">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#E8892B]">
                Account
              </p>
              <p className="truncate font-display text-lg font-semibold text-[#3B1642]">
                {user.name}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700"
            >
              <LogOut className="h-3.5 w-3.5" />
              Out
            </button>
          </div>
          <nav className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {NAV_ITEMS.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? "border-[#3B1642] bg-[#3B1642] text-[#FBF7F0]"
                      : "border-[#E6DCD0] bg-white text-[#222222]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Desktop Sidebar */}
        <aside className="no-print hidden lg:col-span-3 lg:block">
          <div className="rounded-3xl border border-[#E6DCD0] bg-white p-5 shadow-editorial">
            <div className="border-b border-[#E6DCD0] pb-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#E8892B]">
                Account
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold text-[#3B1642]">
                {user.name}
              </h2>
              <p className="truncate text-xs text-[#5F5754]">{user.email || user.phone}</p>
            </div>
            <nav className="mt-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const active = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      active
                        ? "bg-[#3B1642] text-[#FBF7F0]"
                        : "text-[#222222] hover:bg-[#FBF7F0]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-700 transition hover:bg-rose-50"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </nav>
          </div>
        </aside>
        <div className="lg:col-span-9">{children}</div>
      </div>
    </div>
  );
}
