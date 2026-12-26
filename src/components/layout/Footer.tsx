import Link from "next/link";
import { MapPin, Phone, Mail, Clock, MessageCircle } from "lucide-react";
import { BRAND } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/format";
import { BrandLogo } from "@/components/ui/BrandLogo";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="no-print border-t border-[#E6DCD0] bg-[#3B1642] pb-20 text-[#FBF7F0] lg:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <BrandLogo inverted />
            <p className="max-w-xs text-sm leading-relaxed text-[#E6DCE9]">
              Your trusted family clothing destination in Sanganer, Jaipur — bringing together festive ethnic wear, everyday comfort, and contemporary styles for Men, Women, and Kids.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={buildWhatsAppUrl("Hello Hani Life Style, I have a question about your collection.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#E8892B] px-4 py-2 text-xs font-semibold text-[#2A0E30] transition hover:bg-[#f09b46]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Chat on WhatsApp
              </a>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h3 className="font-display text-base font-semibold tracking-wide text-[#E8892B]">
              Shop Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#E6DCE9]">
              <li><Link href="/category/men" className="hover:text-[#E8892B]">Men&apos;s Collection</Link></li>
              <li><Link href="/category/women" className="hover:text-[#E8892B]">Women&apos;s Collection</Link></li>
              <li><Link href="/category/kids" className="hover:text-[#E8892B]">Kids&apos; Collection</Link></li>
              <li><Link href="/shop?tag=new-arrival" className="hover:text-[#E8892B]">New Arrivals</Link></li>
              <li><Link href="/shop?tag=festive" className="hover:text-[#E8892B]">Festive & Wedding</Link></li>
              <li><Link href="/shop?tag=offer" className="hover:text-[#E8892B]">Special Offers</Link></li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h3 className="font-display text-base font-semibold tracking-wide text-[#E8892B]">
              Help & Policies
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#E6DCE9]">
              <li><Link href="/about" className="hover:text-[#E8892B]">About Hani Life Style</Link></li>
              <li><Link href="/contact" className="hover:text-[#E8892B]">Contact & Store Map</Link></li>
              <li><Link href="/shipping-policy" className="hover:text-[#E8892B]">Shipping Policy</Link></li>
              <li><Link href="/return-exchange" className="hover:text-[#E8892B]">Returns & Exchange</Link></li>
              <li><Link href="/faq" className="hover:text-[#E8892B]">FAQs</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-[#E8892B]">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-[#E8892B]">Terms & Conditions</Link></li>
            </ul>
          </div>

          {/* Store Details */}
          <div>
            <h3 className="font-display text-base font-semibold tracking-wide text-[#E8892B]">
              Visit Our Store
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#E6DCE9]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E8892B]" />
                <span>{BRAND.addressFull}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#E8892B]" />
                <a href={BRAND.phoneHref} className="hover:text-[#E8892B]">
                  {BRAND.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#E8892B]" />
                <a href={`mailto:${BRAND.email}`} className="hover:text-[#E8892B]">
                  {BRAND.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#E8892B]" />
                <span>{BRAND.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-[#CFC2D4] sm:flex-row lg:pr-20">
          <p>© {year} {BRAND.name}. All rights reserved. Clothing store in Sanganer, Jaipur.</p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-white/20 px-2.5 py-1">UPI</span>
            <span className="rounded-md border border-white/20 px-2.5 py-1">Cards</span>
            <span className="rounded-md border border-white/20 px-2.5 py-1">Net Banking</span>
            <span className="rounded-md border border-white/20 px-2.5 py-1">COD</span>
            <Link href="/admin" className="ml-2 text-[#E8892B] hover:underline">
              Staff Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
