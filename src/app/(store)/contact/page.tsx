import type { Metadata } from "next";
import { MapPin, Phone, Mail, Clock, MessageCircle, ExternalLink } from "lucide-react";
import { BRAND } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/format";

export const metadata: Metadata = {
  title: "Contact & Store Map — Sanganer, Jaipur",
  description:
    "Visit Hani Life Style clothing store in Sanganer, Jaipur. Call or WhatsApp +91 8824638410 for orders, sizing help, and store directions.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8892B]">
        Get in Touch
      </p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-[#3B1642] sm:text-5xl">
        Contact & Visit Our Store
      </h1>
      <p className="mt-3 max-w-2xl text-sm text-[#5F5754] sm:text-base">
        Questions about sizing, bulk family orders, delivery pincodes, or exchange requests? Reach out directly or drop by our Sanganer store.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          {[
            { icon: MapPin, label: "Store Address", value: BRAND.addressFull },
            { icon: Phone, label: "Phone", value: BRAND.phoneDisplay, href: BRAND.phoneHref },
            { icon: Mail, label: "Email", value: BRAND.email, href: `mailto:${BRAND.email}` },
            { icon: Clock, label: "Store Hours", value: BRAND.hours },
          ].map((item) => (
            <div key={item.label} className="flex items-start gap-4 rounded-2xl border border-[#E6DCD0] bg-white p-5 shadow-editorial">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F3EDF5] text-[#3B1642]">
                <item.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8A807A]">{item.label}</p>
                {item.href ? (
                  <a href={item.href} className="mt-1 block text-sm font-semibold text-[#3B1642] hover:underline">
                    {item.value}
                  </a>
                ) : (
                  <p className="mt-1 text-sm text-[#222222]">{item.value}</p>
                )}
              </div>
            </div>
          ))}

          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href={buildWhatsAppUrl("Hello Hani Life Style, I need help with an order.")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1FB858]"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Us
            </a>
            <a
              href={BRAND.mapDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#3B1642]/30 bg-white px-6 py-3 text-sm font-semibold text-[#3B1642] transition hover:bg-[#F3EDF5]"
            >
              Open in Google Maps
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-[#E6DCD0] bg-white shadow-editorial lg:col-span-7">
          <iframe
            title="Hani Life Style Location Map - Sanganer, Jaipur"
            src={BRAND.mapEmbedUrl}
            className="h-[420px] w-full border-0 lg:h-full lg:min-h-[460px]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </div>
  );
}
