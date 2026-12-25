import type { Metadata } from "next";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPolicyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8892B]">Legal</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-[#3B1642]">Privacy Policy</h1>
      <div className="mt-8 space-y-6 rounded-3xl border border-[#E6DCD0] bg-white p-6 text-sm leading-relaxed text-[#423B39] shadow-editorial sm:p-10">
        <p>{BRAND.name} respects your privacy. We collect only the information needed to process orders, provide customer support, and manage your account (name, phone number, email, delivery addresses, and order history).</p>
        <p><strong>Payments:</strong> Online payments are processed securely by Razorpay. We never store your card numbers, CVV, or UPI PIN on our servers.</p>
        <p><strong>Security:</strong> Passwords are encrypted using salted hashing, sessions use secure HTTP-only cookies, and your contact details are never sold to third parties.</p>
        <p>For data requests, email <a href={`mailto:${BRAND.email}`} className="font-semibold text-[#3B1642] underline">{BRAND.email}</a> or call {BRAND.phoneDisplay}.</p>
      </div>
    </article>
  );
}
