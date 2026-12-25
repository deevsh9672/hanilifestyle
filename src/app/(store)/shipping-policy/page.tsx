import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description: "Delivery timelines, charges, and pincode coverage for Hani Life Style orders.",
};

export default function ShippingPolicyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8892B]">Policy</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-[#3B1642]">Shipping Policy</h1>
      <div className="mt-8 space-y-6 rounded-3xl border border-[#E6DCD0] bg-white p-6 text-sm leading-relaxed text-[#423B39] shadow-editorial sm:p-10">
        <section>
          <h2 className="font-display text-xl font-semibold text-[#3B1642]">Dispatch Timelines</h2>
          <p className="mt-2">Confirmed orders are packed and dispatched from our Sanganer, Jaipur store within 1–2 business days (excluding public holidays).</p>
        </section>
        <section>
          <h2 className="font-display text-xl font-semibold text-[#3B1642]">Delivery Estimates</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Sanganer & Jaipur city: 1–2 business days</li>
            <li>Rajasthan major cities: 2–4 business days</li>
            <li>Rest of India: 4–7 business days depending on courier serviceability</li>
          </ul>
        </section>
        <section>
          <h2 className="font-display text-xl font-semibold text-[#3B1642]">Shipping Charges & COD</h2>
          <p className="mt-2">Standard shipping rates and free-shipping thresholds are displayed clearly in your Cart and Checkout summary before payment. Cash on Delivery (COD), when enabled in store settings, may carry a nominal handling fee shown prior to order confirmation.</p>
        </section>
      </div>
    </article>
  );
}
