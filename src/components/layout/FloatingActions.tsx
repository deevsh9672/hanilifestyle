"use client";

import { MessageCircle, Phone } from "lucide-react";
import { BRAND } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/format";

export function FloatingActions() {
  return (
    <div className="no-print fixed right-4 bottom-20 z-30 flex flex-col gap-2.5 lg:bottom-6">
      <a
        href={BRAND.phoneHref}
        aria-label={`Call ${BRAND.name}`}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-[#3B1642] text-[#FBF7F0] shadow-editorial-lg transition hover:scale-105 hover:bg-[#2A0E30]"
      >
        <Phone className="h-5 w-5" />
      </a>
      <a
        href={buildWhatsAppUrl("Hello Hani Life Style! I'd like help choosing an outfit.")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`WhatsApp ${BRAND.name}`}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-editorial-lg transition hover:scale-105 hover:bg-[#1FB858]"
      >
        <MessageCircle className="h-6 w-6" />
      </a>
    </div>
  );
}
