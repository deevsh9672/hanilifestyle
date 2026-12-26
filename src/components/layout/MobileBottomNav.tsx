"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Heart, ShoppingBag, User } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { cartCount, wishlistIds } = useStore();

  const items = [
    { href: "/", label: "Home", icon: Home, badge: 0 },
    { href: "/shop", label: "Categories", icon: LayoutGrid, badge: 0 },
    { href: "/account/wishlist", label: "Wishlist", icon: Heart, badge: wishlistIds.length },
    { href: "/cart", label: "Cart", icon: ShoppingBag, badge: cartCount },
    { href: "/account", label: "Account", icon: User, badge: 0 },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="no-print fixed right-0 bottom-0 left-0 z-40 border-t border-[#E6DCD0] bg-[#FBF7F0]/98 backdrop-blur-md lg:hidden"
    >
      <div className="grid grid-cols-5">
        {items.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href) ||
                (item.href === "/shop" && pathname.startsWith("/category"));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex min-w-0 flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-medium transition sm:py-2.5 sm:text-[11px] ${
                isActive ? "text-[#3B1642]" : "text-[#5F5754]"
              }`}
            >
              <span className="relative">
                <Icon className={`h-4.5 w-4.5 sm:h-5 sm:w-5 ${isActive ? "stroke-[2.3]" : "stroke-[1.8]"}`} />
                {item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E8892B] px-1 text-[9px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </span>
              <span className="truncate">{item.label}</span>
              {isActive && (
                <span className="absolute top-0 h-0.5 w-8 rounded-full bg-[#3B1642]" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
