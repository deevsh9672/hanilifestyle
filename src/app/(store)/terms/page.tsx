import type { Metadata } from "next";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Terms & Conditions",
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8892B]">Legal</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-[#3B1642]">Terms & Conditions</h1>
      <div className="mt-8 space-y-6 rounded-3xl border border-[#E6DCD0] bg-white p-6 text-sm leading-relaxed text-[#423B39] shadow-editorial sm:p-10">
        <p>By using the {BRAND.name} website, you agree to provide accurate delivery and contact details when placing an order.</p>
        <p><strong>Pricing & Stock:</strong> All prices are listed in INR (₹). Final order totals, coupons, and stock availability are validated securely on our server at checkout.</p>
        <p><strong>Colours:</strong> Slight variations in fabric shade may appear due to lighting and screen calibration, especially on hand-crafted ethnic textiles.</p>
        <p><strong>Jurisdiction:</strong> All transactions are governed by Indian law under the jurisdiction of Jaipur, Rajasthan.</p>
      </div>
    </article>
  );
}
