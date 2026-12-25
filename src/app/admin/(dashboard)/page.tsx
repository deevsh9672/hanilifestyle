"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { IndianRupee, ShoppingBag, AlertTriangle, TrendingUp } from "lucide-react";
import { formatINR } from "@/lib/format";

interface DashboardData {
  role: string;
  todaySales: number;
  todayOrders: number;
  totalOrders: number;
  revenueChart: Array<{ date: string; revenue: number; orders: number }>;
  topProducts: Array<{ _id: string; title: string; minPrice: number; soldCount: number; totalStock: number }>;
  lowStock: Array<{ _id: string; title: string; totalStock: number }>;
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/dashboard", { cache: "no-store" })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) setError(d.error || "Could not load dashboard");
        else setData(d);
      })
      .catch(() => setError("Network error"));
  }, []);

  if (error) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        {error}
      </div>
    );
  }
  if (!data) return <div className="skeleton-shimmer h-96 rounded-3xl" />;

  const kpis = [
    { label: "Today's Sales", value: formatINR(data.todaySales), icon: IndianRupee },
    { label: "Today's Orders", value: String(data.todayOrders), icon: ShoppingBag },
    { label: "Total Orders", value: String(data.totalOrders), icon: TrendingUp },
    { label: "Low Stock Items", value: String(data.lowStock.length), icon: AlertTriangle },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-3xl font-semibold text-[#3B1642]">Dashboard</h1>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#5F5754] shadow-xs">
          Role: {data.role}
        </span>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="rounded-2xl border border-[#E6DCD0] bg-white p-5 shadow-editorial">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8A807A]">{k.label}</p>
                <Icon className="h-4 w-4 text-[#E8892B]" />
              </div>
              <p className="mt-2 font-display text-2xl font-semibold text-[#3B1642] sm:text-3xl">
                {k.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Revenue Chart */}
      <div className="rounded-3xl border border-[#E6DCD0] bg-white p-6 shadow-editorial">
        <h2 className="font-display text-xl font-semibold text-[#3B1642]">Revenue (Last 7 Days)</h2>
        {data.revenueChart.length > 0 ? (
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.revenueChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFE8DE" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(val) => formatINR(Number(val))} />
                <Bar dataKey="revenue" fill="#3B1642" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="mt-6 rounded-2xl bg-[#FBF7F0] p-8 text-center text-sm text-[#5F5754]">
            No orders recorded in the last 7 days yet. Chart updates automatically from real orders.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Top Products */}
        <div className="rounded-3xl border border-[#E6DCD0] bg-white p-6 shadow-editorial">
          <h2 className="font-display text-xl font-semibold text-[#3B1642]">Top Products</h2>
          <div className="mt-4 divide-y divide-[#F2EADF] text-sm">
            {data.topProducts.length === 0 ? (
              <p className="py-4 text-[#8A807A]">No products found yet.</p>
            ) : (
              data.topProducts.map((p) => (
                <div key={p._id} className="flex items-center justify-between py-2.5">
                  <span className="truncate pr-3 font-medium text-[#222222]">{p.title}</span>
                  <span className="shrink-0 text-xs text-[#5F5754]">
                    {p.soldCount} sold · {formatINR(p.minPrice)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Low Stock */}
        <div className="rounded-3xl border border-[#E6DCD0] bg-white p-6 shadow-editorial">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#3B1642]">Low Stock Alerts</h2>
            <Link href="/admin/products" className="text-xs font-semibold text-[#E8892B] hover:underline">
              Manage stock →
            </Link>
          </div>
          <div className="mt-4 divide-y divide-[#F2EADF] text-sm">
            {data.lowStock.length === 0 ? (
              <p className="py-4 text-emerald-700">All products are comfortably stocked.</p>
            ) : (
              data.lowStock.map((p) => (
                <div key={p._id} className="flex items-center justify-between py-2.5">
                  <span className="truncate pr-3 font-medium text-[#222222]">{p.title}</span>
                  <span className="shrink-0 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700">
                    {p.totalStock} left
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
