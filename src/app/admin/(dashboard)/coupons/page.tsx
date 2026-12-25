"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { formatINR } from "@/lib/format";

interface CouponRow {
  _id: string;
  code: string;
  type: "FLAT" | "PERCENT";
  value: number;
  minOrderValue: number;
  maxDiscount: number;
  usedCount: number;
  isActive: boolean;
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [form, setForm] = useState({
    code: "",
    type: "PERCENT",
    value: 10,
    minOrderValue: 1499,
    maxDiscount: 500,
    description: "",
  });

  async function load() {
    const res = await fetch("/api/admin/coupons", { cache: "no-store" });
    if (res.ok) setCoupons((await res.json()).coupons ?? []);
  }
  useEffect(() => { load(); }, []);

  async function addCoupon(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) { setForm({ ...form, code: "", description: "" }); load(); }
  }

  async function delCoupon(id: string) {
    await fetch(`/api/admin/coupons?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-semibold text-[#3B1642]">Coupons & Offers</h1>
      <form onSubmit={addCoupon} className="grid grid-cols-2 gap-3 rounded-3xl border border-[#E6DCD0] bg-white p-6 shadow-editorial sm:grid-cols-3">
        <input required placeholder="CODE (e.g. FESTIVE15)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="rounded-xl border border-[#E6DCD0] px-3.5 py-2 text-sm uppercase" />
        <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="rounded-xl border border-[#E6DCD0] px-3.5 py-2 text-sm">
          <option value="PERCENT">Percentage (%)</option><option value="FLAT">Flat (₹)</option>
        </select>
        <input required type="number" placeholder="Value" value={form.value} onChange={(e) => setForm({ ...form, value: Number(e.target.value) })} className="rounded-xl border border-[#E6DCD0] px-3.5 py-2 text-sm" />
        <input type="number" placeholder="Min Order (₹)" value={form.minOrderValue} onChange={(e) => setForm({ ...form, minOrderValue: Number(e.target.value) })} className="rounded-xl border border-[#E6DCD0] px-3.5 py-2 text-sm" />
        <input type="number" placeholder="Max Discount (₹)" value={form.maxDiscount} onChange={(e) => setForm({ ...form, maxDiscount: Number(e.target.value) })} className="rounded-xl border border-[#E6DCD0] px-3.5 py-2 text-sm" />
        <button type="submit" className="rounded-full bg-[#3B1642] px-5 py-2 text-xs font-semibold text-white">Create Coupon</button>
      </form>
      <div className="overflow-x-auto rounded-3xl border border-[#E6DCD0] bg-white shadow-editorial">
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b border-[#E6DCD0] text-xs uppercase text-[#8A807A]"><th className="px-5 py-3">Code</th><th className="px-4 py-3">Discount</th><th className="px-4 py-3">Min Order</th><th className="px-4 py-3">Used</th><th className="px-4 py-3 text-right">Action</th></tr></thead>
          <tbody className="divide-y divide-[#F2EADF]">
            {coupons.map((c) => (
              <tr key={c._id}>
                <td className="px-5 py-3 font-mono font-bold text-[#3B1642]">{c.code}</td>
                <td className="px-4 py-3">{c.type === "PERCENT" ? `${c.value}%` : formatINR(c.value)}</td>
                <td className="px-4 py-3">{formatINR(c.minOrderValue)}</td>
                <td className="px-4 py-3">{c.usedCount}</td>
                <td className="px-4 py-3 text-right"><button type="button" onClick={() => delCoupon(c._id)} className="text-rose-600"><Trash2 className="h-4 w-4" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
