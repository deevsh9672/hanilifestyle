"use client";

import { MessageCircle, Phone } from "lucide-react";
import { BRAND } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/format";

export function FloatingActions() {
  return (
    <div className="no-print fixed right-3 bottom-20 z-30 flex flex-col gap-2 sm:right-4 lg:bottom-6 lg:gap-2.5">
      <a
        href={BRAND.phoneHref}
        aria-label={`Call ${BRAND.name}`}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-[#3B1642] text-[#FBF7F0] shadow-editorial-lg transition hover:scale-105 hover:bg-[#2A0E30] lg:h-12 lg:w-12"
      >
        <Phone className="h-4.5 w-4.5 lg:h-5 lg:w-5" />
      </a>
      <a
        href={buildWhatsAppUrl("Hello Hani Life Style! I'd like help choosing an outfit.")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`WhatsApp ${BRAND.name}`}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-[#25D366] text-white shadow-editorial-lg transition hover:scale-105 hover:bg-[#1FB858] lg:h-12 lg:w-12"
      >
        <MessageCircle className="h-5 w-5 lg:h-6 lg:w-6" />
      </a>
    </div>
  );
}
