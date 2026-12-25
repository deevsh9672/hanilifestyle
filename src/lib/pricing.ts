import type { CartItemView, PricingSummary } from "@/types";
import { DEFAULT_STORE_SETTINGS } from "./sample-data";

export interface CouponLike {
  code: string;
  type: "FLAT" | "PERCENT";
  value: number;
  minOrderValue?: number;
  maxDiscount?: number;
  usageLimit?: number;
  usedCount?: number;
  validFrom?: Date | string;
  validUntil?: Date | string | null;
  applicableCategories?: string[];
  isActive?: boolean;
}

export interface StoreShippingSettings {
  shippingCharge: number;
  freeShippingThreshold: number;
  codEnabled: boolean;
  codCharge: number;
  maxCodAmount: number;
}

export function evaluateCoupon(
  coupon: CouponLike | null | undefined,
  subtotal: number,
  now = new Date()
): { valid: boolean; discount: number; error?: string } {
  if (!coupon) return { valid: false, discount: 0, error: "Coupon code not found." };
  if (coupon.isActive === false) {
    return { valid: false, discount: 0, error: "This coupon is currently inactive." };
  }
  if (coupon.validFrom && new Date(coupon.validFrom).getTime() > now.getTime()) {
    return { valid: false, discount: 0, error: "This coupon is not active yet." };
  }
  if (coupon.validUntil && new Date(coupon.validUntil).getTime() < now.getTime()) {
    return { valid: false, discount: 0, error: "This coupon has expired." };
  }
  if (coupon.usageLimit && coupon.usageLimit > 0 && (coupon.usedCount ?? 0) >= coupon.usageLimit) {
    return { valid: false, discount: 0, error: "This coupon usage limit has been reached." };
  }
  const minVal = coupon.minOrderValue ?? 0;
  if (subtotal < minVal) {
    return {
      valid: false,
      discount: 0,
      error: `Minimum order of ₹${minVal.toLocaleString("en-IN")} required for ${coupon.code}.`,
    };
  }

  let discount =
    coupon.type === "PERCENT" ? Math.round((subtotal * coupon.value) / 100) : Math.round(coupon.value);
  if (coupon.maxDiscount && coupon.maxDiscount > 0) {
    discount = Math.min(discount, coupon.maxDiscount);
  }
  discount = Math.min(discount, subtotal);
  return { valid: true, discount };
}

export function computePricingSummary(
  items: Pick<CartItemView, "mrp" | "sellingPrice" | "quantity">[],
  options?: {
    coupon?: CouponLike | null;
    paymentMethod?: "RAZORPAY" | "COD";
    settings?: Partial<StoreShippingSettings>;
  }
): PricingSummary & { couponError?: string } {
  const s: StoreShippingSettings = {
    shippingCharge: options?.settings?.shippingCharge ?? DEFAULT_STORE_SETTINGS.shippingCharge,
    freeShippingThreshold:
      options?.settings?.freeShippingThreshold ?? DEFAULT_STORE_SETTINGS.freeShippingThreshold,
    codEnabled: options?.settings?.codEnabled ?? DEFAULT_STORE_SETTINGS.codEnabled,
    codCharge: options?.settings?.codCharge ?? DEFAULT_STORE_SETTINGS.codCharge,
    maxCodAmount: options?.settings?.maxCodAmount ?? DEFAULT_STORE_SETTINGS.maxCodAmount,
  };

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const mrpTotal = items.reduce((sum, i) => sum + Math.round(i.mrp) * i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + Math.round(i.sellingPrice) * i.quantity, 0);
  const productDiscount = Math.max(0, mrpTotal - subtotal);

  let couponCode: string | null = null;
  let couponDiscount = 0;
  let couponError: string | undefined;

  if (options?.coupon && subtotal > 0) {
    const res = evaluateCoupon(options.coupon, subtotal);
    if (res.valid) {
      couponCode = options.coupon.code;
      couponDiscount = res.discount;
    } else {
      couponError = res.error;
    }
  }

  const discountedSubtotal = Math.max(0, subtotal - couponDiscount);
  const shippingCharge =
    subtotal === 0
      ? 0
      : discountedSubtotal >= s.freeShippingThreshold
      ? 0
      : s.shippingCharge;

  const codCharge =
    subtotal > 0 && options?.paymentMethod === "COD" ? s.codCharge : 0;

  const grandTotal = discountedSubtotal + shippingCharge + codCharge;

  return {
    itemCount,
    mrpTotal,
    subtotal,
    productDiscount,
    couponCode,
    couponDiscount,
    shippingCharge,
    freeShippingThreshold: s.freeShippingThreshold,
    codCharge,
    grandTotal,
    ...(couponError ? { couponError } : {}),
  };
}
