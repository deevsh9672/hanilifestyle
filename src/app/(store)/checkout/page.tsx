"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck, Truck, CreditCard, Banknote, Lock } from "lucide-react";
import type { CartItemView, PricingSummary } from "@/types";
import { formatINR } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const router = useRouter();
  const { user, authLoading, setCartCount, toast } = useStore();
  const [items, setItems] = useState<CartItemView[]>([]);
  const [summary, setSummary] = useState<PricingSummary | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"RAZORPAY" | "COD">("COD");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [address, setAddress] = useState({
    label: "Home",
    fullName: "",
    phone: "",
    line1: "",
    line2: "",
    landmark: "",
    city: "Jaipur",
    state: "Rajasthan",
    pincode: "302029",
  });

  useEffect(() => {
    fetch(`/api/cart?paymentMethod=${paymentMethod}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        setItems(data.items ?? []);
        setSummary(data.summary ?? null);
      })
      .finally(() => setLoading(false));
  }, [paymentMethod]);

  useEffect(() => {
    if (user) {
      setAddress((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || "",
        phone: prev.phone || (user.phone || "").replace(/^\+91/, ""),
      }));
    }
  }, [user]);

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          address,
          paymentMethod,
          couponCode: summary?.couponCode || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not place order.");
        setSubmitting(false);
        return;
      }

      if (paymentMethod === "COD") {
        setCartCount(0);
        toast("Order placed successfully!", "success");
        router.push(`/order-confirmation/${data.orderNumber}`);
        return;
      }

      // Razorpay flow
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay || !data.razorpay) {
        setError("Could not load Razorpay checkout. Please try again.");
        setSubmitting(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: data.razorpay.keyId,
        amount: data.razorpay.amountPaise,
        currency: "INR",
        name: "Hani Life Style",
        description: `Order ${data.orderNumber}`,
        order_id: data.razorpay.orderId,
        prefill: {
          name: address.fullName,
          email: user?.email || "",
          contact: address.phone,
        },
        theme: { color: "#3B1642" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const vRes = await fetch("/api/payments/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderNumber: data.orderNumber,
              ...response,
            }),
          });
          if (vRes.ok) {
            setCartCount(0);
            toast("Payment verified & order confirmed!", "success");
            router.push(`/order-confirmation/${data.orderNumber}`);
          } else {
            const vd = await vRes.json();
            setError(vd.error || "Payment verification failed.");
          }
          setSubmitting(false);
        },
        modal: {
          ondismiss: () => setSubmitting(false),
        },
      });
      rzp.open();
    } catch {
      setError("Network error during checkout.");
      setSubmitting(false);
    }
  }

  if (loading || authLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="skeleton-shimmer h-96 rounded-3xl" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-3xl border border-[#E6DCD0] bg-white p-8 shadow-editorial">
          <Lock className="mx-auto h-10 w-10 text-[#3B1642]" />
          <h1 className="mt-4 font-display text-3xl font-semibold text-[#3B1642]">
            Sign in to Checkout
          </h1>
          <p className="mt-2 text-sm text-[#5F5754]">
            Sign in with your email or mobile OTP to complete your order, track delivery, and download invoices.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/login?next=/checkout"
              className="rounded-full bg-[#3B1642] px-6 py-3 text-sm font-semibold text-[#FBF7F0]"
            >
              Sign In
            </Link>
            <Link
              href="/signup?next=/checkout"
              className="rounded-full border border-[#3B1642]/30 px-6 py-3 text-sm font-semibold text-[#3B1642]"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!items.length || !summary) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#3B1642]">Your cart is empty</h1>
        <Link href="/shop" className="mt-6 inline-flex rounded-full bg-[#3B1642] px-6 py-3 text-sm font-semibold text-white">
          Explore Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      <h1 className="font-display text-3xl font-semibold text-[#3B1642] sm:text-4xl">Checkout</h1>

      <form onSubmit={handlePlaceOrder} className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Address + Payment */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-3xl border border-[#E6DCD0] bg-white p-6 shadow-editorial">
            <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-[#3B1642]">
              <Truck className="h-5 w-5 text-[#E8892B]" />
              Delivery Address
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-[#5F5754]">Full Name *</label>
                <input
                  required
                  value={address.fullName}
                  onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm focus:border-[#3B1642] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#5F5754]">Mobile Number *</label>
                <input
                  required
                  maxLength={10}
                  value={address.phone}
                  onChange={(e) => setAddress({ ...address, phone: e.target.value.replace(/\D/g, "") })}
                  placeholder="10-digit mobile"
                  className="mt-1 w-full rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm focus:border-[#3B1642] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-[#5F5754]">House / Flat / Street *</label>
                <input
                  required
                  value={address.line1}
                  onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm focus:border-[#3B1642] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#5F5754]">Area / Colony</label>
                <input
                  value={address.line2}
                  onChange={(e) => setAddress({ ...address, line2: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm focus:border-[#3B1642] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#5F5754]">Landmark</label>
                <input
                  value={address.landmark}
                  onChange={(e) => setAddress({ ...address, landmark: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm focus:border-[#3B1642] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#5F5754]">City *</label>
                <input
                  required
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm focus:border-[#3B1642] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#5F5754]">State *</label>
                <input
                  required
                  value={address.state}
                  onChange={(e) => setAddress({ ...address, state: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm focus:border-[#3B1642] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#5F5754]">Pincode *</label>
                <input
                  required
                  maxLength={6}
                  value={address.pincode}
                  onChange={(e) => setAddress({ ...address, pincode: e.target.value.replace(/\D/g, "") })}
                  className="mt-1 w-full rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm focus:border-[#3B1642] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="rounded-3xl border border-[#E6DCD0] bg-white p-6 shadow-editorial">
            <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-[#3B1642]">
              <ShieldCheck className="h-5 w-5 text-[#E8892B]" />
              Payment Method
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMethod("RAZORPAY")}
                className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                  paymentMethod === "RAZORPAY"
                    ? "border-[#3B1642] bg-[#F3EDF5]"
                    : "border-[#E6DCD0] hover:border-[#3B1642]/50"
                }`}
              >
                <CreditCard className="mt-0.5 h-5 w-5 text-[#3B1642]" />
                <div>
                  <p className="text-sm font-semibold text-[#222222]">Razorpay Online</p>
                  <p className="text-xs text-[#5F5754]">UPI, Cards, Net Banking</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("COD")}
                className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                  paymentMethod === "COD"
                    ? "border-[#3B1642] bg-[#F3EDF5]"
                    : "border-[#E6DCD0] hover:border-[#3B1642]/50"
                }`}
              >
                <Banknote className="mt-0.5 h-5 w-5 text-[#3B1642]" />
                <div>
                  <p className="text-sm font-semibold text-[#222222]">Cash on Delivery</p>
                  <p className="text-xs text-[#5F5754]">Pay at your doorstep</p>
                </div>
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5">
          <div className="sticky top-28 rounded-3xl border border-[#E6DCD0] bg-white p-6 shadow-editorial">
            <h2 className="font-display text-xl font-semibold text-[#3B1642]">Order Summary</h2>
            <ul className="mt-4 max-h-60 divide-y divide-[#F2EADF] overflow-y-auto text-sm">
              {items.map((item) => (
                <li key={item.variantSku} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#222222]">{item.title}</p>
                    <p className="text-xs text-[#8A807A]">
                      {item.colour} · {item.size} × {item.quantity}
                    </p>
                  </div>
                  <span className="shrink-0 font-semibold text-[#3B1642]">
                    {formatINR(item.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-[#E6DCD0] pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-[#5F5754]">Subtotal</dt><dd>{formatINR(summary.subtotal)}</dd></div>
              {summary.couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <dt>Coupon ({summary.couponCode})</dt><dd>−{formatINR(summary.couponDiscount)}</dd>
                </div>
              )}
              <div className="flex justify-between"><dt className="text-[#5F5754]">Shipping</dt><dd>{summary.shippingCharge === 0 ? "FREE" : formatINR(summary.shippingCharge)}</dd></div>
              {summary.codCharge > 0 && (
                <div className="flex justify-between"><dt className="text-[#5F5754]">COD Handling Fee</dt><dd>{formatINR(summary.codCharge)}</dd></div>
              )}
              <div className="flex justify-between border-t border-[#E6DCD0] pt-3 text-lg font-bold text-[#3B1642]">
                <dt>Total Payable</dt><dd>{formatINR(summary.grandTotal)}</dd>
              </div>
            </dl>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 w-full rounded-full bg-[#3B1642] py-3.5 text-sm font-semibold text-[#FBF7F0] shadow-editorial transition hover:bg-[#2A0E30] disabled:opacity-50"
            >
              {submitting
                ? "Processing..."
                : paymentMethod === "RAZORPAY"
                ? `Pay ${formatINR(summary.grandTotal)} Securely`
                : `Place COD Order (${formatINR(summary.grandTotal)})`}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
