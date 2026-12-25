"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { FAQS } from "@/lib/constants";

export default function FaqAccordion() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {FAQS.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div
            key={item.q}
            className="overflow-hidden rounded-2xl border border-[#E6DCD0] bg-white shadow-editorial"
          >
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left font-medium text-[#222222] transition hover:bg-[#FBF7F0]"
            >
              <span className="font-display text-lg font-semibold text-[#3B1642]">{item.q}</span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-[#E8892B] transition-transform ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="border-t border-[#F2EADF] px-6 py-4 text-sm leading-relaxed text-[#5F5754]">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
