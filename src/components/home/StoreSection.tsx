import Link from "next/link";
import Image from "next/image";
import { MapPin, Phone, Clock, MessageCircle, Camera } from "lucide-react";
import { BRAND } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/format";

export function StoreSection() {
  return (
    <section className="border-t border-[#E6DCD0] bg-[#F2EADF]/60 py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Details */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8892B]">
              Visit Our Store
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-[#3B1642] sm:text-4xl">
              Experience Fabrics in Person at Sanganer, Jaipur
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#5F5754] sm:text-base">
              Prefer seeing textures, drape, and festive embroidery up close? Visit Hani Life Style with your family for personal styling help, instant sizing, and our complete seasonal racks.
            </p>

            <div className="mt-6 space-y-3 rounded-2xl border border-[#E6DCD0] bg-white p-5 shadow-editorial">
              <div className="flex items-start gap-3 text-sm text-[#222222]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E8892B]" />
                <span>{BRAND.addressFull}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-[#222222]">
                <Clock className="h-4 w-4 shrink-0 text-[#E8892B]" />
                <span>{BRAND.hours}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-[#222222]">
                <Phone className="h-4 w-4 shrink-0 text-[#E8892B]" />
                <a href={BRAND.phoneHref} className="font-semibold text-[#3B1642] hover:underline">
                  {BRAND.phoneDisplay}
                </a>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-full bg-[#3B1642] px-6 py-3 text-sm font-semibold text-[#FBF7F0] transition hover:bg-[#2A0E30]"
              >
                Get Directions & Map
              </Link>
              <a
                href={buildWhatsAppUrl("Hello Hani Life Style, I would like directions to your Sanganer store.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#3B1642]/30 bg-white px-6 py-3 text-sm font-semibold text-[#3B1642] transition hover:bg-[#F3EDF5]"
              >
                <MessageCircle className="h-4 w-4 text-[#25D366]" />
                WhatsApp Store
              </a>
            </div>
          </div>

          {/* Photo Slots Ready for Real Store Photos */}
          <div className="grid grid-cols-2 gap-4 lg:col-span-7">
            <div className="relative col-span-2 aspect-[16/9] overflow-hidden rounded-3xl border border-[#E6DCD0] bg-white shadow-editorial">
              <Image
                src="/images/hero-festive.jpg"
                alt="Store photo placeholder — replace with real Hani Life Style storefront photo"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
              <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between gap-2 rounded-2xl bg-[#2A0E30]/80 px-4 py-2.5 text-xs text-[#FBF7F0] backdrop-blur-xs">
                <span className="flex items-center gap-2">
                  <Camera className="h-4 w-4 text-[#E8892B]" />
                  Real store interior photo slot (`public/images/store-main.jpg`)
                </span>
              </div>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#E6DCD0] bg-white shadow-editorial">
              <Image
                src="/images/cat-men.jpg"
                alt="Men's section photo placeholder"
                fill
                sizes="(max-width: 1024px) 50vw, 29vw"
                className="object-cover"
              />
              <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#2A0E30]/80 px-3 py-1 text-[10px] font-medium text-[#FBF7F0]">
                Store Photo Slot 2
              </span>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#E6DCD0] bg-white shadow-editorial">
              <Image
                src="/images/cat-women.jpg"
                alt="Women's section photo placeholder"
                fill
                sizes="(max-width: 1024px) 50vw, 29vw"
                className="object-cover"
              />
              <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#2A0E30]/80 px-3 py-1 text-[10px] font-medium text-[#FBF7F0]">
                Store Photo Slot 3
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
