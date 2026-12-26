"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  FolderTree,
  Image as ImageIcon,
  Tag,
  RotateCcw,
  Users,
  MessageSquare,
  BarChart3,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "OWNER" | "STAFF";
}

const LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, ownerOnly: false, exact: true },
  { href: "/admin/products", label: "Products", icon: Package, ownerOnly: false },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart, ownerOnly: false },
  { href: "/admin/categories", label: "Categories", icon: FolderTree, ownerOnly: true },
  { href: "/admin/banners", label: "Banners", icon: ImageIcon, ownerOnly: true },
  { href: "/admin/coupons", label: "Coupons & Offers", icon: Tag, ownerOnly: true },
  { href: "/admin/returns", label: "Returns & Refunds", icon: RotateCcw, ownerOnly: true },
  { href: "/admin/customers", label: "Customers", icon: Users, ownerOnly: true },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquare, ownerOnly: true },
  { href: "/admin/reports", label: "Reports & CSV", icon: BarChart3, ownerOnly: true },
  { href: "/admin/settings", label: "Settings", icon: Settings, ownerOnly: true },
];

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    fetch("/api/admin/auth", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) {
          router.replace("/admin/login");
          return;
        }
        const data = await res.json();
        setAdmin(data.admin);
      })
      .finally(() => setChecking(false));
  }, [router]);

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.replace("/admin/login");
  }

  if (checking || !admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FBF7F0]">
        <div className="skeleton-shimmer h-16 w-64 rounded-2xl" />
      </div>
    );
  }

  const visibleLinks = LINKS.filter((l) => !l.ownerOnly || admin.role === "OWNER");

  const sidebarContent = (onNavClick?: () => void) => (
    <>
      <div className="flex items-center justify-between border-b border-white/10 p-5">
        <div>
          <BrandLogo inverted compact size="sm" />
          <p className="mt-2 inline-block rounded-full bg-[#E8892B]/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FBD3A4]">
            {admin.role} Panel
          </p>
        </div>
        {onNavClick && (
          <button
            type="button"
            onClick={onNavClick}
            className="rounded-lg p-1.5 text-[#E6DCE9] hover:bg-white/10 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {visibleLinks.map((link) => {
          const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onNavClick}
              className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                active ? "bg-[#E8892B] text-[#2A0E30]" : "text-[#E6DCE9] hover:bg-white/10"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="space-y-1 border-t border-white/10 p-3">
        <Link
          href="/"
          target="_blank"
          onClick={onNavClick}
          className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs text-[#E6DCE9] hover:bg-white/10"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          View Customer Store
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-xs text-rose-200 hover:bg-rose-500/20"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out ({admin.name})
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-[#F6F1EA]">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 flex-col bg-[#3B1642] text-[#FBF7F0] lg:flex">
        {sidebarContent()}
      </aside>

      {/* Mobile & Tablet Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-[#3B1642] text-[#FBF7F0] shadow-editorial-lg">
            {sidebarContent(() => setMobileOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="min-w-0 flex-1 overflow-x-hidden">
        <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-[#E6DCD0] bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-1.5 text-[#3B1642] hover:bg-[#F3EDF5]"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-display text-lg font-semibold text-[#3B1642]">
              HLS Admin
            </span>
            <span className="rounded-full bg-[#FDF1E3] px-2 py-0.5 text-[10px] font-bold uppercase text-[#C96E16]">
              {admin.role}
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-full border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50"
          >
            Logout
          </button>
        </header>
        <main className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
