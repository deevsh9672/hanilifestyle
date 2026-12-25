import type { Metadata } from "next";
import Link from "next/link";
import FaqAccordion from "@/components/home/FaqAccordion";

export const metadata: Metadata = {
  title: "Frequently Asked Questions (FAQ)",
};

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8892B]">Help Centre</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-[#3B1642] sm:text-5xl">
        Frequently Asked Questions
      </h1>
      <p className="mt-3 text-sm text-[#5F5754] sm:text-base">
        Everything you need to know about shopping at Hani Life Style.
      </p>
      <div className="mt-8">
        <FaqAccordion />
      </div>
      <p className="mt-8 text-center text-sm text-[#5F5754]">
        Still have a question?{" "}
        <Link href="/contact" className="font-semibold text-[#3B1642] underline">
          Contact our Sanganer store →
        </Link>
      </p>
    </div>
  );
}
