"use client";

import { useEffect, useState } from "react";
import { formatDate, formatINR } from "@/lib/format";

interface CustomerRow {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  isBlocked: boolean;
  createdAt: string;
  orderCount: number;
  totalSpent: number;
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);

  async function load() {
    const res = await fetch("/api/admin/customers", { cache: "no-store" });
    if (res.ok) setCustomers((await res.json()).customers ?? []);
  }
  useEffect(() => { load(); }, []);

  async function toggleBlock(userId: string, isBlocked: boolean) {
    await fetch("/api/admin/customers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, isBlocked }),
    });
    load();
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-semibold text-[#3B1642]">Customers</h1>
      <div className="overflow-x-auto rounded-3xl border border-[#E6DCD0] bg-white shadow-editorial">
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b border-[#E6DCD0] text-xs uppercase text-[#8A807A]"><th className="px-5 py-3">Customer</th><th className="px-4 py-3">Contact</th><th className="px-4 py-3">Orders</th><th className="px-4 py-3">Spent</th><th className="px-4 py-3">Joined</th><th className="px-4 py-3 text-right">Status</th></tr></thead>
          <tbody className="divide-y divide-[#F2EADF]">
            {customers.map((c) => (
              <tr key={c._id}>
                <td className="px-5 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3 text-xs text-[#5F5754]">{c.email || "—"}<br />{c.phone || ""}</td>
                <td className="px-4 py-3">{c.orderCount}</td>
                <td className="px-4 py-3 font-semibold text-[#3B1642]">{formatINR(c.totalSpent)}</td>
                <td className="px-4 py-3 text-xs text-[#8A807A]">{formatDate(c.createdAt)}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleBlock(c._id, !c.isBlocked)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      c.isBlocked ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                    }`}
                  >
                    {c.isBlocked ? "Unblock" : "Block"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
