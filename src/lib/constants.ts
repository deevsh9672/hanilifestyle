export const BRAND = {
  name: "Hani Life Style",
  tagline: "Family Wears | New Collection",
  description:
    "Discover premium family clothing in Sanganer, Jaipur — curated ethnic wear, festive collections, daily essentials, and winter wear for Men, Women, and Kids.",
  phoneDisplay: "+91 8824638410",
  phoneHref: "tel:+918824638410",
  whatsappNumber: "918824638410",
  email: "care@hanilifestyle.com",
  locationShort: "Sanganer, Jaipur, Rajasthan",
  addressFull: "Hani Life Style, Main Market, Sanganer, Jaipur, Rajasthan 302029, India",
  city: "Jaipur",
  state: "Rajasthan",
  pincode: "302029",
  hours: "Open Daily: 10:30 AM – 9:30 PM",
  mapEmbedUrl:
    "https://www.google.com/maps?q=Sanganer,+Jaipur,+Rajasthan+302029,+India&output=embed",
  mapDirectionsUrl:
    "https://www.google.com/maps/search/?api=1&query=Sanganer+Jaipur+Rajasthan+302029",
  currency: "INR",
  colors: {
    plum: "#3B1642",
    gold: "#E8892B",
    ivory: "#FBF7F0",
    charcoal: "#222222",
  },
} as const;

export const ORDER_STATUS_FLOW = [
  "PLACED",
  "CONFIRMED",
  "PACKED",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
] as const;

export const ALL_ORDER_STATUSES = [
  ...ORDER_STATUS_FLOW,
  "CANCELLED",
  "RETURN_REQUESTED",
  "RETURNED",
  "REFUNDED",
] as const;

export type OrderStatus = (typeof ALL_ORDER_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PLACED: "Placed",
  CONFIRMED: "Confirmed",
  PACKED: "Packed",
  SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  RETURN_REQUESTED: "Return Requested",
  RETURNED: "Returned",
  REFUNDED: "Refunded",
};

export const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  PLACED: "bg-amber-50 text-amber-800 border-amber-200",
  CONFIRMED: "bg-indigo-50 text-indigo-800 border-indigo-200",
  PACKED: "bg-purple-50 text-purple-800 border-purple-200",
  SHIPPED: "bg-sky-50 text-sky-800 border-sky-200",
  OUT_FOR_DELIVERY: "bg-orange-50 text-orange-800 border-orange-200",
  DELIVERED: "bg-emerald-50 text-emerald-800 border-emerald-200",
  CANCELLED: "bg-rose-50 text-rose-800 border-rose-200",
  RETURN_REQUESTED: "bg-yellow-50 text-yellow-800 border-yellow-200",
  RETURNED: "bg-stone-100 text-stone-700 border-stone-300",
  REFUNDED: "bg-teal-50 text-teal-800 border-teal-200",
};

export const CATEGORY_TREE = [
  {
    name: "Men",
    slug: "men",
    gender: "MEN" as const,
    image: "/images/cat-men.jpg",
    description: "Sharp casuals, tailored formals, and festive ethnic wear for men.",
    subCategories: [
      { name: "Shirts", slug: "men-shirts" },
      { name: "T-Shirts", slug: "men-t-shirts" },
      { name: "Jeans", slug: "men-jeans" },
      { name: "Trousers", slug: "men-trousers" },
      { name: "Ethnic Wear", slug: "men-ethnic-wear" },
      { name: "Winter Wear", slug: "men-winter-wear" },
    ],
  },
  {
    name: "Women",
    slug: "women",
    gender: "WOMEN" as const,
    image: "/images/cat-women.jpg",
    description: "Graceful kurtis, festive suits, sarees, lehengas, and contemporary silhouettes.",
    subCategories: [
      { name: "Kurtis", slug: "women-kurtis" },
      { name: "Suits", slug: "women-suits" },
      { name: "Sarees", slug: "women-sarees" },
      { name: "Lehengas", slug: "women-lehengas" },
      { name: "Dresses", slug: "women-dresses" },
      { name: "Tops", slug: "women-tops" },
      { name: "Jeans", slug: "women-jeans" },
      { name: "Winter Wear", slug: "women-winter-wear" },
    ],
  },
  {
    name: "Kids",
    slug: "kids",
    gender: "KIDS" as const,
    image: "/images/cat-kids.jpg",
    description: "Comfortable everyday styles and joyful festive outfits for boys, girls, and infants.",
    subCategories: [
      { name: "Boys", slug: "kids-boys" },
      { name: "Girls", slug: "kids-girls" },
      { name: "Infants", slug: "kids-infants" },
      { name: "Ethnic Wear", slug: "kids-ethnic-wear" },
      { name: "Winter Wear", slug: "kids-winter-wear" },
    ],
  },
] as const;

export const SIZE_GUIDES = {
  MEN: {
    title: "Men's Apparel Size Chart (in inches)",
    headers: ["Size", "Chest", "Waist", "Shoulder", "Length"],
    rows: [
      ["S", "38", "30", "17", "27"],
      ["M", "40", "32", "17.5", "28"],
      ["L", "42", "34", "18.5", "29"],
      ["XL", "44", "36", "19", "30"],
      ["XXL", "46", "38", "20", "31"],
    ],
  },
  WOMEN: {
    title: "Women's Apparel Size Chart (in inches)",
    headers: ["Size", "Bust", "Waist", "Hip", "Shoulder"],
    rows: [
      ["XS", "32", "26", "36", "13.5"],
      ["S", "34", "28", "38", "14"],
      ["M", "36", "30", "40", "14.5"],
      ["L", "38", "32", "42", "15"],
      ["XL", "40", "34", "44", "15.5"],
      ["XXL", "42", "36", "46", "16"],
    ],
  },
  KIDS: {
    title: "Kids' Apparel Size Chart (by Age)",
    headers: ["Size", "Age", "Chest (in)", "Waist (in)", "Height (cm)"],
    rows: [
      ["2-3Y", "2–3 yrs", "21", "20", "92–98"],
      ["4-5Y", "4–5 yrs", "23", "21.5", "104–110"],
      ["6-7Y", "6–7 yrs", "25", "23", "116–122"],
      ["8-9Y", "8–9 yrs", "27", "24", "128–134"],
      ["10-12Y", "10–12 yrs", "29.5", "25.5", "140–152"],
    ],
  },
  SAREE: {
    title: "Saree Measurements",
    headers: ["Component", "Length", "Details"],
    rows: [
      ["Saree Drape", "5.5 metres", "Standard full drape"],
      ["Blouse Piece", "0.8 metres", "Unstitched matching fabric included"],
    ],
  },
  INFANT: {
    title: "Infant Size Chart",
    headers: ["Size", "Age", "Weight (kg)", "Height (cm)"],
    rows: [
      ["0-3M", "0–3 months", "3.5–5.5", "56–62"],
      ["3-6M", "3–6 months", "5.5–7.5", "62–68"],
      ["6-12M", "6–12 months", "7.5–10", "68–76"],
      ["12-18M", "12–18 months", "10–12", "76–84"],
    ],
  },
} as const;

export const COLOR_SWATCHES = [
  { name: "Deep Plum", hex: "#3B1642" },
  { name: "Orange Gold", hex: "#E8892B" },
  { name: "Ivory", hex: "#FBF7F0" },
  { name: "Charcoal", hex: "#222222" },
  { name: "Indigo", hex: "#263B59" },
  { name: "Maroon", hex: "#6B1D2F" },
  { name: "Emerald", hex: "#1B5E4A" },
  { name: "Blush Rose", hex: "#D69AA3" },
  { name: "Mustard", hex: "#C89B2D" },
] as const;

export const COOKIE_NAMES = {
  customer: "hls_session",
  admin: "hls_admin_session",
  guestCart: "hls_cart_token",
} as const;

export const FAQS = [
  {
    q: "Where is Hani Life Style located?",
    a: "Our store is located in Sanganer, Jaipur, Rajasthan. You can visit us any day between 10:30 AM and 9:30 PM, or order online with delivery across Jaipur and serviceable Indian pincodes.",
  },
  {
    q: "Do you offer Cash on Delivery (COD)?",
    a: "Yes, Cash on Delivery is available on eligible pincodes and orders within our store's COD limit. You can also pay securely via UPI, debit/credit cards, and net banking through Razorpay.",
  },
  {
    q: "How can I check if you deliver to my pincode?",
    a: "Enter your 6-digit pincode on any product page to verify delivery availability and estimated dispatch timelines.",
  },
  {
    q: "What is your return and exchange policy?",
    a: "Unworn items with original tags intact can be requested for return or size exchange within 7 days of delivery from your My Orders page.",
  },
  {
    q: "Can I order directly on WhatsApp?",
    a: "Absolutely! Every product page includes an 'Order on WhatsApp' button that opens a pre-filled message to +91 8824638410 with the selected item, size, and colour.",
  },
  {
    q: "How do I track my order?",
    a: "Log in to your Account → My Orders to see live status updates (Placed, Confirmed, Packed, Shipped, Out for Delivery, Delivered) and download your invoice.",
  },
] as const;
