"use client";

import { useState } from "react";
import { Copy, Check, Tag } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

const COUPONS = [
  {
    code: "HANI10",
    title: "10% Off Festive Shopping",
    desc: "Valid on orders above ₹1,999 · Max discount ₹500",
  },
  {
    code: "JAIPUR200",
    title: "Flat ₹200 Instant Savings",
    desc: "Valid on orders above ₹1,499 across Men, Women & Kids",
  },
];

export function CouponStrip() {
  const { toast } = useStore();
  const [copied, setCopied] = useState<string | null>(null);

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
      toast(`Coupon ${code} copied — apply it in Cart!`, "success");
      setTimeout(() => setCopied(null), 2200);
    } catch {
      toast(`Use code ${code} at checkout`, "info");
    }
  }

  return (
    <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
      {COUPONS.map((c) => (
        <div
          key={c.code}
          className="card-luxury-hover flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-dashed border-[#E8892B]/70 bg-gradient-to-r from-[#FFF9F1] to-[#FDF1E3] p-5"
        >
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#B85F12]">
              <Tag className="h-3.5 w-3.5" />
              Sample Offer Code
            </p>
            <h3 className="mt-1 font-display text-xl font-semibold text-[#3B1642]">{c.title}</h3>
            <p className="mt-0.5 text-xs text-[#5F5754]">{c.desc}</p>
          </div>
          <button
            type="button"
            onClick={() => copyCode(c.code)}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#3B1642] px-4 py-2.5 font-mono text-xs font-bold tracking-wider text-[#F8D082] transition hover:bg-[#2A0E30]"
          >
            {copied === c.code ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
            {copied === c.code ? "COPIED" : c.code}
          </button>
        </div>
      ))}
    </div>
  );
}
