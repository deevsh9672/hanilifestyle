import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { COOKIE_NAMES } from "./constants";
import { connectDB, isMongoConfigured } from "./db";
import { getCustomerSession } from "./auth";
import { getStoreSettings } from "./data-service";
import { computePricingSummary, type CouponLike } from "./pricing";
import { SAMPLE_PRODUCTS } from "./sample-data";
import { Cart } from "@/models/Cart";
import { Product } from "@/models/Product";
import { Coupon } from "@/models/Coupon";
import type { CartItemView, PricingSummary } from "@/types";

export interface RawCartLine {
  productId: string;
  variantSku: string;
  quantity: number;
}

const PREVIEW_CART_COOKIE = "hls_preview_cart";

const SAMPLE_COUPONS: CouponLike[] = [
  {
    code: "HANI10",
    type: "PERCENT",
    value: 10,
    minOrderValue: 1999,
    maxDiscount: 500,
    isActive: true,
  },
  {
    code: "JAIPUR200",
    type: "FLAT",
    value: 200,
    minOrderValue: 1499,
    maxDiscount: 200,
    isActive: true,
  },
];

export async function readPreviewCartCookie(): Promise<{
  items: RawCartLine[];
  couponCode: string | null;
}> {
  const store = await cookies();
  const raw = store.get(PREVIEW_CART_COOKIE)?.value;
  if (!raw) return { items: [], couponCode: null };
  try {
    const parsed = JSON.parse(Buffer.from(raw, "base64url").toString("utf8"));
    return {
      items: Array.isArray(parsed.items) ? parsed.items : [],
      couponCode: typeof parsed.couponCode === "string" ? parsed.couponCode : null,
    };
  } catch {
    return { items: [], couponCode: null };
  }
}

export function writePreviewCartCookie(
  res: NextResponse,
  data: { items: RawCartLine[]; couponCode: string | null }
) {
  const encoded = Buffer.from(JSON.stringify(data), "utf8").toString("base64url");
  res.cookies.set(PREVIEW_CART_COOKIE, encoded, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function getOrCreateGuestToken(): Promise<{
  token: string;
  isNew: boolean;
}> {
  const store = await cookies();
  const existing = store.get(COOKIE_NAMES.guestCart)?.value;
  if (existing) return { token: existing, isNew: false };
  return { token: crypto.randomBytes(20).toString("hex"), isNew: true };
}

export function attachGuestTokenCookie(res: NextResponse, token: string) {
  res.cookies.set(COOKIE_NAMES.guestCart, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function loadHydratedCart(paymentMethod?: "RAZORPAY" | "COD"): Promise<{
  items: CartItemView[];
  summary: PricingSummary & { couponError?: string };
  couponCode: string | null;
  usingMongo: boolean;
}> {
  const settings = await getStoreSettings();
  let rawItems: RawCartLine[] = [];
  let couponCode: string | null = null;
  let usingMongo = false;

  if (isMongoConfigured()) {
    try {
      await connectDB();
      usingMongo = true;
      const session = await getCustomerSession();
      const store = await cookies();
      const guestToken = store.get(COOKIE_NAMES.guestCart)?.value;

      const cartDoc = session
        ? await Cart.findOne({ user: session.sub }).lean()
        : guestToken
        ? await Cart.findOne({ guestToken }).lean()
        : null;

      if (cartDoc) {
        const itemsList = (cartDoc.items || []) as Array<{
          product: unknown;
          variantSku: string;
          quantity: number;
        }>;
        rawItems = itemsList.map((i) => ({
          productId: String(i.product),
          variantSku: String(i.variantSku),
          quantity: Number(i.quantity),
        }));
        couponCode = cartDoc.couponCode || null;
      }
    } catch {
      usingMongo = false;
    }
  }

  if (!usingMongo) {
    const preview = await readPreviewCartCookie();
    rawItems = preview.items;
    couponCode = preview.couponCode;
  }

  const hydrated: CartItemView[] = [];
  if (usingMongo && rawItems.length > 0) {
    const productIds = rawItems.map((i) => i.productId);
    const products = await Product.find({ _id: { $in: productIds }, isActive: true }).lean();
    const map = new Map(products.map((p) => [String(p._id), p]));
    for (const line of rawItems) {
      const p = map.get(line.productId);
      if (!p) continue;
      const v = (p.variants || []).find(
        (vr: { sku: string }) => vr.sku.toUpperCase() === line.variantSku.toUpperCase()
      );
      if (!v) continue;
      const qty = Math.max(1, Math.min(line.quantity, Math.max(1, v.stock)));
      hydrated.push({
        productId: String(p._id),
        slug: p.slug,
        title: p.title,
        image: p.images?.[0]?.url || "/images/cat-women.jpg",
        variantSku: v.sku,
        colour: v.colour,
        colourHex: v.colourHex || "#3B1642",
        size: v.size,
        mrp: v.mrp,
        sellingPrice: v.sellingPrice,
        stock: v.stock,
        quantity: qty,
        lineTotal: v.sellingPrice * qty,
        isSample: p.isSample,
      });
    }
  } else if (!usingMongo && rawItems.length > 0) {
    for (const line of rawItems) {
      const p = SAMPLE_PRODUCTS.find((sp) => sp._id === line.productId);
      if (!p) continue;
      const v = p.variants.find(
        (vr) => vr.sku.toUpperCase() === line.variantSku.toUpperCase()
      );
      if (!v) continue;
      const qty = Math.max(1, Math.min(line.quantity, Math.max(1, v.stock)));
      hydrated.push({
        productId: p._id,
        slug: p.slug,
        title: p.title,
        image: p.images[0]?.url || "/images/cat-women.jpg",
        variantSku: v.sku,
        colour: v.colour,
        colourHex: v.colourHex,
        size: v.size,
        mrp: v.mrp,
        sellingPrice: v.sellingPrice,
        stock: v.stock,
        quantity: qty,
        lineTotal: v.sellingPrice * qty,
        isSample: p.isSample,
      });
    }
  }

  let couponDoc: CouponLike | null = null;
  if (couponCode) {
    if (usingMongo) {
      couponDoc = (await Coupon.findOne({ code: couponCode.toUpperCase() }).lean()) as
        | CouponLike
        | null;
    } else {
      couponDoc = SAMPLE_COUPONS.find((c) => c.code === couponCode!.toUpperCase()) ?? null;
    }
  }

  const summary = computePricingSummary(hydrated, {
    coupon: couponDoc,
    paymentMethod,
    settings,
  });

  return { items: hydrated, summary, couponCode, usingMongo };
}
