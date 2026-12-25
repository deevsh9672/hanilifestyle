"use client";

import { Download, BarChart3, Boxes } from "lucide-react";

export default function AdminReportsPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-semibold text-[#3B1642]">Sales & Stock Reports</h1>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-[#E6DCD0] bg-white p-6 shadow-editorial">
          <BarChart3 className="h-8 w-8 text-[#E8892B]" />
          <h2 className="mt-3 font-display text-2xl font-semibold text-[#3B1642]">Sales Report (CSV)</h2>
          <p className="mt-1 text-sm text-[#5F5754]">
            Export order numbers, dates, customer names, payment status, discounts, shipping, and INR totals.
          </p>
          <a
            href="/api/admin/reports?type=sales&format=csv"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#3B1642] px-5 py-2.5 text-sm font-semibold text-white"
          >
            <Download className="h-4 w-4" />
            Download Sales CSV
          </a>
        </div>
        <div className="rounded-3xl border border-[#E6DCD0] bg-white p-6 shadow-editorial">
          <Boxes className="h-8 w-8 text-[#E8892B]" />
          <h2 className="mt-3 font-display text-2xl font-semibold text-[#3B1642]">Stock Report (CSV)</h2>
          <p className="mt-1 text-sm text-[#5F5754]">
            Export all product variants with SKU, colour, size, MRP, selling price, and live stock quantity.
          </p>
          <a
            href="/api/admin/reports?type=stock&format=csv"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#E8892B] px-5 py-2.5 text-sm font-semibold text-[#2A0E30]"
          >
            <Download className="h-4 w-4" />
            Download Stock CSV
          </a>
        </div>
      </div>
    </div>
  );
}
