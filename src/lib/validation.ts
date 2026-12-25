import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(80),
  email: z.string().trim().email("Enter a valid email address").optional().or(z.literal("")),
  phone: z
    .string()
    .trim()
    .regex(/^(\+91)?[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number")
    .optional()
    .or(z.literal("")),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100),
});

export const loginSchema = z.object({
  identifier: z.string().trim().min(3, "Enter your email or mobile number"),
  password: z.string().min(1, "Enter your password"),
});

export const otpSendSchema = z.object({
  phone: z
    .string()
    .trim()
    .regex(/^(\+91)?[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
});

export const otpVerifySchema = z.object({
  phone: z
    .string()
    .trim()
    .regex(/^(\+91)?[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit OTP"),
  name: z.string().trim().min(2).max(80).optional(),
});

export const addressSchema = z.object({
  label: z.string().trim().min(1).max(30).default("Home"),
  fullName: z.string().trim().min(2, "Full name required").max(80),
  phone: z
    .string()
    .trim()
    .regex(/^(\+91)?[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  line1: z.string().trim().min(4, "Enter house/street address").max(160),
  line2: z.string().trim().max(160).optional().default(""),
  landmark: z.string().trim().max(100).optional().default(""),
  city: z.string().trim().min(2, "City required").max(60),
  state: z.string().trim().min(2, "State required").max(60),
  pincode: z.string().trim().regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit pincode"),
  isDefault: z.boolean().optional().default(false),
});

export const checkoutSchema = z.object({
  address: addressSchema,
  paymentMethod: z.enum(["RAZORPAY", "COD"]),
  couponCode: z.string().trim().max(30).optional().nullable(),
});

export const reviewSchema = z.object({
  productId: z.string().trim().min(1),
  orderId: z.string().trim().min(1),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional().default(""),
  comment: z.string().trim().min(10, "Please share at least 10 characters").max(1500),
});

export const returnRequestSchema = z.object({
  orderId: z.string().trim().min(1),
  type: z.enum(["CANCEL", "RETURN", "EXCHANGE"]),
  reason: z.string().trim().min(3, "Please select or enter a reason").max(200),
  customerNotes: z.string().trim().max(600).optional().default(""),
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1),
        sku: z.string().trim().min(1),
        quantity: z.number().int().min(1),
        exchangeSize: z.string().trim().optional().default(""),
      })
    )
    .optional()
    .default([]),
});

export const productInputSchema = z.object({
  title: z.string().trim().min(2).max(160),
  slug: z.string().trim().optional(),
  shortDescription: z.string().trim().max(300).optional().default(""),
  description: z.string().trim().optional().default(""),
  categorySlug: z.string().trim().min(1),
  categoryName: z.string().trim().min(1),
  subCategorySlug: z.string().trim().optional().default(""),
  subCategoryName: z.string().trim().optional().default(""),
  gender: z.enum(["MEN", "WOMEN", "KIDS", "UNISEX"]).default("WOMEN"),
  fabric: z.string().trim().optional().default(""),
  careInstructions: z.string().trim().optional().default(""),
  fit: z.string().trim().optional().default(""),
  occasion: z.string().trim().optional().default(""),
  sizeGuideType: z.enum(["MEN", "WOMEN", "KIDS", "SAREE", "INFANT"]).default("WOMEN"),
  collectionTags: z.array(z.string()).default([]),
  images: z
    .array(
      z.object({
        url: z.string().trim().min(1),
        publicId: z.string().optional().default(""),
        alt: z.string().optional().default(""),
        colour: z.string().optional().default(""),
      })
    )
    .default([]),
  variants: z
    .array(
      z.object({
        sku: z.string().trim().min(2),
        colour: z.string().trim().min(1),
        colourHex: z.string().trim().default("#3B1642"),
        size: z.string().trim().min(1),
        mrp: z.number().min(0),
        sellingPrice: z.number().min(0),
        stock: z.number().int().min(0),
      })
    )
    .min(1, "Add at least one variant with SKU, price, and stock"),
  isSample: z.boolean().optional().default(false),
  isFeatured: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
});

export const couponInputSchema = z.object({
  code: z.string().trim().min(3).max(30).transform((v) => v.toUpperCase()),
  description: z.string().trim().max(200).optional().default(""),
  type: z.enum(["FLAT", "PERCENT"]),
  value: z.number().positive(),
  minOrderValue: z.number().min(0).default(0),
  maxDiscount: z.number().min(0).default(0),
  usageLimit: z.number().int().min(0).default(0),
  perUserLimit: z.number().int().min(0).default(1),
  validFrom: z.string().optional(),
  validUntil: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
});

export const settingsInputSchema = z.object({
  storeName: z.string().trim().min(2).max(80),
  tagline: z.string().trim().max(120),
  phone: z.string().trim().min(8).max(20),
  whatsapp: z.string().trim().min(8).max(20),
  email: z.string().trim().email(),
  addressLines: z.array(z.string().trim()).min(1),
  city: z.string().trim().min(2),
  state: z.string().trim().min(2),
  pincode: z.string().trim().regex(/^[1-9][0-9]{5}$/),
  storeHours: z.string().trim().max(100),
  shippingCharge: z.number().min(0),
  freeShippingThreshold: z.number().min(0),
  codEnabled: z.boolean(),
  codCharge: z.number().min(0),
  maxCodAmount: z.number().min(0),
  allowAllIndia: z.boolean(),
  serviceablePincodes: z.array(z.string().trim()).default([]),
  gstNumber: z.string().trim().max(30).optional().default(""),
  invoicePrefix: z.string().trim().min(2).max(10).default("HLS"),
  lowStockThreshold: z.number().int().min(0).default(5),
});
