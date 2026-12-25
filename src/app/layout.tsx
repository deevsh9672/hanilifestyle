import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { StoreProvider } from "@/components/providers/StoreProvider";
import { BRAND } from "@/lib/constants";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://hanilifestyle.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${BRAND.name} — ${BRAND.tagline} | Clothing Store in Sanganer Jaipur`,
    template: `%s | ${BRAND.name}`,
  },
  description: BRAND.description,
  keywords: [
    "clothing store in Sanganer Jaipur",
    "Hani Life Style",
    "family clothing store Jaipur",
    "ethnic wear Sanganer",
    "kurtis sarees lehengas Jaipur",
    "men women kids clothing Jaipur",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: BRAND.name,
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: BRAND.description,
    images: [{ url: "/images/hero-festive.jpg", width: 1200, height: 630, alt: BRAND.name }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: BRAND.description,
    images: ["/images/hero-festive.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "ClothingStore",
    name: BRAND.name,
    description: BRAND.description,
    telephone: BRAND.phoneDisplay,
    priceRange: "₹₹",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Main Market, Sanganer",
      addressLocality: "Jaipur",
      addressRegion: "Rajasthan",
      postalCode: "302029",
      addressCountry: "IN",
    },
    openingHours: "Mo-Su 10:30-21:30",
    url: siteUrl,
  };

  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen bg-[#FBF7F0] text-[#222222] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
        />
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
