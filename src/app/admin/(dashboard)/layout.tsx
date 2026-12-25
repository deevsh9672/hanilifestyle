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
} from "lucide-react";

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

  return (
    <div className="flex min-h-screen bg-[#F6F1EA]">
      {/* Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 flex-col bg-[#3B1642] text-[#FBF7F0] lg:flex">
        <div className="border-b border-white/10 p-5">
          <p className="font-display text-xl font-semibold text-[#FBF7F0]">Hani Life Style</p>
          <p className="mt-1 inline-block rounded-full bg-[#E8892B]/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FBD3A4]">
            {admin.role} Panel
          </p>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {visibleLinks.map((link) => {
            const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active ? "bg-[#E8892B] text-[#2A0E30]" : "text-[#E6DCE9] hover:bg-white/10"
                }`}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="space-y-1 border-t border-white/10 p-3">
          <Link
            href="/"
            target="_blank"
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
      </aside>

      {/* Main Content */}
      <div className="flex-1 overflow-x-hidden">
        <div className="no-print flex items-center justify-between border-b border-[#E6DCD0] bg-white px-4 py-3 lg:hidden">
          <span className="font-display text-lg font-semibold text-[#3B1642]">HLS Admin ({admin.role})</span>
          <button type="button" onClick={handleLogout} className="text-xs font-semibold text-rose-700">
            Logout
          </button>
        </div>
        <main className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
