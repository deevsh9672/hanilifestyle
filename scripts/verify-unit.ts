import assert from "node:assert/strict";
import crypto from "node:crypto";
import { computePricingSummary, evaluateCoupon } from "../src/lib/pricing";
import { calcDiscountPercent, formatINR, isValidPincode, normalizeIndianPhone } from "../src/lib/format";
import { buildCsv } from "../src/lib/csv";
import { verifyRazorpayPaymentSignature } from "../src/lib/razorpay";

console.log("Running Hani Life Style unit verification checks...");

// 1. Formatters
assert.equal(formatINR(1499), "₹1,499");
assert.equal(calcDiscountPercent(2000, 1500), 25);
assert.equal(calcDiscountPercent(1000, 1200), 0);
assert.equal(isValidPincode("302029"), true);
assert.equal(isValidPincode("001234"), false);
assert.equal(isValidPincode("30202"), false);
assert.equal(normalizeIndianPhone("8824638410"), "+918824638410");

// 2. Pricing & Coupons (server-side single source of truth)
const cartItems = [
  { mrp: 2499, sellingPrice: 1799, quantity: 1 },
  { mrp: 1599, sellingPrice: 999, quantity: 1 },
];
const noCoupon = computePricingSummary(cartItems, { paymentMethod: "RAZORPAY" });
assert.equal(noCoupon.itemCount, 2);
assert.equal(noCoupon.mrpTotal, 4098);
assert.equal(noCoupon.subtotal, 2798);
assert.equal(noCoupon.productDiscount, 1300);
assert.equal(noCoupon.shippingCharge, 0); // free shipping above 1499
assert.equal(noCoupon.codCharge, 0);
assert.equal(noCoupon.grandTotal, 2798);

const withCoupon = computePricingSummary(cartItems, {
  coupon: { code: "HANI10", type: "PERCENT", value: 10, minOrderValue: 1999, maxDiscount: 500, isActive: true },
  paymentMethod: "COD",
  settings: { shippingCharge: 79, freeShippingThreshold: 1499, codCharge: 49 },
});
assert.equal(withCoupon.couponDiscount, 280); // 10% of 2798 rounded
assert.equal(withCoupon.codCharge, 49);
assert.equal(withCoupon.grandTotal, 2798 - 280 + 49);

const belowMin = evaluateCoupon(
  { code: "HANI10", type: "PERCENT", value: 10, minOrderValue: 1999, isActive: true },
  1200
);
assert.equal(belowMin.valid, false);

// 3. CSV formula injection neutralization
const csv = buildCsv(["Name", "Formula"], [["Safe", "=SUM(A1:A2)"], ["Quote", 'He said "hi"']]);
assert.ok(csv.includes("'=SUM(A1:A2)"));
assert.ok(csv.includes('"He said ""hi"""'));

// 4. Razorpay HMAC signature verification
process.env.RAZORPAY_KEY_SECRET = "test_secret_hani_2026";
const validSig = crypto
  .createHmac("sha256", "test_secret_hani_2026")
  .update("order_ABC|pay_XYZ")
  .digest("hex");
assert.equal(
  verifyRazorpayPaymentSignature({
    razorpayOrderId: "order_ABC",
    razorpayPaymentId: "pay_XYZ",
    razorpaySignature: validSig,
  }),
  true
);
assert.equal(
  verifyRazorpayPaymentSignature({
    razorpayOrderId: "order_ABC",
    razorpayPaymentId: "pay_XYZ",
    razorpaySignature: validSig.replace(/^./, validSig[0] === "a" ? "b" : "a"),
  }),
  false
);

console.log("✓ All unit verification checks passed!");
