export interface ProductImage {
  url: string;
  publicId?: string;
  alt: string;
  colour?: string;
  sortOrder?: number;
}

export interface ProductVariant {
  sku: string;
  colour: string;
  colourHex: string;
  size: string;
  mrp: number;
  sellingPrice: number;
  stock: number;
  isActive?: boolean;
}

export interface ProductDTO {
  _id: string;
  title: string;
  slug: string;
  brand: string;
  shortDescription: string;
  description: string;
  categorySlug: string;
  categoryName: string;
  subCategorySlug: string;
  subCategoryName: string;
  gender: "MEN" | "WOMEN" | "KIDS" | "UNISEX";
  fabric: string;
  careInstructions: string;
  fit?: string;
  occasion?: string;
  sizeGuideType: "MEN" | "WOMEN" | "KIDS" | "SAREE" | "INFANT";
  collectionTags: string[];
  images: ProductImage[];
  variants: ProductVariant[];
  minPrice: number;
  maxPrice: number;
  minMrp: number;
  maxDiscountPercent: number;
  totalStock: number;
  colours: string[];
  sizes: string[];
  ratingAvg: number;
  ratingCount: number;
  isSample: boolean;
  isFeatured: boolean;
  isActive: boolean;
  createdAt?: string;
}

export interface BannerDTO {
  _id: string;
  title: string;
  subtitle: string;
  badge?: string;
  ctaText: string;
  ctaLink: string;
  desktopImage: { url: string; publicId?: string };
  mobileImage?: { url: string; publicId?: string };
  placement: "HERO" | "PROMO" | "FESTIVE" | "WEDDING" | "OFFER";
  sortOrder: number;
  isActive: boolean;
}

export interface CategoryDTO {
  _id: string;
  name: string;
  slug: string;
  parentSlug?: string | null;
  gender: "MEN" | "WOMEN" | "KIDS" | "UNISEX";
  description?: string;
  image?: { url: string; publicId?: string };
  sortOrder: number;
  isActive: boolean;
}

export interface AddressDTO {
  _id?: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface CartItemView {
  productId: string;
  slug: string;
  title: string;
  image: string;
  variantSku: string;
  colour: string;
  colourHex: string;
  size: string;
  mrp: number;
  sellingPrice: number;
  stock: number;
  quantity: number;
  lineTotal: number;
  isSample?: boolean;
}

export interface PricingSummary {
  itemCount: number;
  mrpTotal: number;
  subtotal: number;
  productDiscount: number;
  couponCode: string | null;
  couponDiscount: number;
  shippingCharge: number;
  freeShippingThreshold: number;
  codCharge: number;
  grandTotal: number;
}
