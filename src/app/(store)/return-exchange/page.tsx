import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Return & Exchange Policy",
  description: "Easy 7-day return and size exchange guidelines for Hani Life Style.",
};

export default function ReturnExchangePage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8892B]">Policy</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-[#3B1642]">Returns & Exchange Policy</h1>
      <div className="mt-8 space-y-6 rounded-3xl border border-[#E6DCD0] bg-white p-6 text-sm leading-relaxed text-[#423B39] shadow-editorial sm:p-10">
        <section>
          <h2 className="font-display text-xl font-semibold text-[#3B1642]">7-Day Return & Exchange Window</h2>
          <p className="mt-2">You can request a return or size exchange within 7 days of delivery from your <strong>Account → My Orders</strong> dashboard.</p>
        </section>
        <section>
          <h2 className="font-display text-xl font-semibold text-[#3B1642]">Eligibility Conditions</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Garments must be unworn, unwashed, and free from perfume/stains.</li>
            <li>Original price tags, packaging, and invoice copy must be intact.</li>
            <li>Altered items and innerwear/infant hygiene items are not eligible unless damaged in transit.</li>
          </ul>
        </section>
        <section>
          <h2 className="font-display text-xl font-semibold text-[#3B1642]">Refund Process</h2>
          <p className="mt-2">Once inspected and approved at our Sanganer store, prepaid refunds are initiated to your original payment method (typically 5–7 business days via Razorpay), and COD refunds are processed via UPI/bank transfer.</p>
        </section>
      </div>
    </article>
  );
}
