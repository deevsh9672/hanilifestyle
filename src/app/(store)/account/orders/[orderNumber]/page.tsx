"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Printer, ArrowLeft, Star } from "lucide-react";
import {
  BRAND,
  ORDER_STATUS_FLOW,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  type OrderStatus,
} from "@/lib/constants";
import { formatDate, formatDateTime, formatINR } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";

interface OrderDetail {
  _id: string;
  orderNumber: string;
  invoiceNumber?: string;
  createdAt: string;
  orderStatus: OrderStatus;
  paymentMethod: string;
  paymentStatus: string;
  items: Array<{
    product: string;
    title: string;
    slug: string;
    sku: string;
    colour: string;
    size: string;
    mrp: number;
    sellingPrice: number;
    quantity: number;
    lineTotal: number;
  }>;
  shippingAddress: {
    fullName: string;
    phone: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  pricing: {
    subtotal: number;
    couponCode?: string | null;
    couponDiscount: number;
    shippingCharge: number;
    codCharge: number;
    grandTotal: number;
  };
  statusHistory: Array<{ status: string; note: string; at: string }>;
}

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = use(params);
  const { toast } = useStore();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [reviewedIds, setReviewedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const [actionType, setActionType] = useState<"CANCEL" | "RETURN" | "EXCHANGE" | null>(null);
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");

  const [reviewProductId, setReviewProductId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [revTitle, setRevTitle] = useState("");
  const [revComment, setRevComment] = useState("");

  const load = useCallback(async () => {
    const res = await fetch(`/api/orders/${orderNumber}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setOrder(data.order);
      setReviewedIds(data.reviewedProductIds ?? []);
    }
    setLoading(false);
  }, [orderNumber]);

  useEffect(() => {
    load();
  }, [load]);

  async function submitReturn(e: React.FormEvent) {
    e.preventDefault();
    if (!order || !actionType) return;
    const res = await fetch("/api/returns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId: order._id,
        type: actionType,
        reason,
        customerNotes: notes,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      toast(`${actionType} request submitted`, "success");
      setActionType(null);
      setReason("");
      setNotes("");
      load();
    } else {
      toast(data.error || "Could not submit request", "error");
    }
  }

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!order || !reviewProductId) return;
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: reviewProductId,
        orderId: order._id,
        rating,
        title: revTitle,
        comment: revComment,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      toast(data.message || "Review submitted", "success");
      setReviewProductId(null);
      setRevTitle("");
      setRevComment("");
      load();
    } else {
      toast(data.error || "Could not submit review", "error");
    }
  }

  if (loading) return <div className="skeleton-shimmer h-96 rounded-3xl" />;
  if (!order) return <p className="text-sm text-[#5F5754]">Order not found.</p>;

  const flowIndex = ORDER_STATUS_FLOW.indexOf(
    order.orderStatus as (typeof ORDER_STATUS_FLOW)[number]
  );
  const canCancel = ["PLACED", "CONFIRMED", "PACKED"].includes(order.orderStatus);
  const canReturn = order.orderStatus === "DELIVERED";

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link href="/account/orders" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3B1642] hover:underline">
          <ArrowLeft className="h-4 w-4" />
          Back to Orders
        </Link>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#3B1642]/30 bg-white px-4 py-2 text-xs font-semibold text-[#3B1642]"
          >
            <Printer className="h-3.5 w-3.5" />
            Download / Print Invoice
          </button>
          {canCancel && (
            <button
              type="button"
              onClick={() => setActionType("CANCEL")}
              className="rounded-full bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              Cancel Order
            </button>
          )}
          {canReturn && (
            <>
              <button
                type="button"
                onClick={() => setActionType("RETURN")}
                className="rounded-full bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100"
              >
                Request Return
              </button>
              <button
                type="button"
                onClick={() => setActionType("EXCHANGE")}
                className="rounded-full bg-[#F3EDF5] px-4 py-2 text-xs font-semibold text-[#3B1642]"
              >
                Request Exchange
              </button>
            </>
          )}
        </div>
      </div>

      {/* Printable Invoice Card */}
      <div className="rounded-3xl border border-[#E6DCD0] bg-white p-6 shadow-editorial sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E6DCD0] pb-5">
          <div>
            <p className="font-display text-2xl font-semibold text-[#3B1642]">{BRAND.name}</p>
            <p className="text-xs text-[#5F5754]">{BRAND.addressFull}</p>
            <p className="text-xs text-[#5F5754]">Phone: {BRAND.phoneDisplay}</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8A807A]">Tax Invoice</p>
            <p className="font-mono text-base font-bold text-[#3B1642]">{order.orderNumber}</p>
            <p className="text-xs text-[#5F5754]">Date: {formatDate(order.createdAt)}</p>
            <span className={`mt-2 inline-block rounded-full border px-3 py-0.5 text-xs font-semibold ${ORDER_STATUS_STYLES[order.orderStatus]}`}>
              {ORDER_STATUS_LABELS[order.orderStatus]}
            </span>
          </div>
        </div>

        {/* Status Timeline */}
        {flowIndex >= 0 && (
          <div className="no-print mt-6">
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {ORDER_STATUS_FLOW.map((step, idx) => (
                <div key={step} className="text-center">
                  <div
                    className={`mx-auto h-2 w-full rounded-full ${
                      idx <= flowIndex ? "bg-[#3B1642]" : "bg-[#E6DCD0]"
                    }`}
                  />
                  <p className={`mt-1.5 text-[11px] font-medium ${idx <= flowIndex ? "text-[#3B1642]" : "text-[#8A807A]"}`}>
                    {ORDER_STATUS_LABELS[step]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Items */}
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E6DCD0] text-xs uppercase text-[#8A807A]">
                <th className="py-2 pr-3">Item</th>
                <th className="py-2 pr-3">SKU</th>
                <th className="py-2 pr-3 text-right">Qty</th>
                <th className="py-2 pr-3 text-right">Price</th>
                <th className="py-2 text-right">Total</th>
                {canReturn && <th className="no-print py-2 pl-3 text-right">Review</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2EADF]">
              {order.items.map((item) => (
                <tr key={item.sku}>
                  <td className="py-3 pr-3">
                    <p className="font-medium text-[#222222]">{item.title}</p>
                    <p className="text-xs text-[#8A807A]">{item.colour} · {item.size}</p>
                  </td>
                  <td className="py-3 pr-3 font-mono text-xs text-[#5F5754]">{item.sku}</td>
                  <td className="py-3 pr-3 text-right">{item.quantity}</td>
                  <td className="py-3 pr-3 text-right">{formatINR(item.sellingPrice)}</td>
                  <td className="py-3 text-right font-semibold text-[#3B1642]">{formatINR(item.lineTotal)}</td>
                  {canReturn && (
                    <td className="no-print py-3 pl-3 text-right">
                      {reviewedIds.includes(String(item.product)) ? (
                        <span className="text-xs text-emerald-700">Reviewed</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setReviewProductId(String(item.product))}
                          className="inline-flex items-center gap-1 rounded-full bg-[#FDF1E3] px-3 py-1 text-xs font-semibold text-[#C96E16]"
                        >
                          <Star className="h-3 w-3" /> Write Review
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Address & Totals */}
        <div className="mt-6 grid grid-cols-1 gap-6 border-t border-[#E6DCD0] pt-5 sm:grid-cols-2">
          <div className="text-xs text-[#5F5754]">
            <p className="font-semibold uppercase tracking-wider text-[#3B1642]">Shipping Address</p>
            <p className="mt-1 font-medium text-[#222222]">{order.shippingAddress.fullName}</p>
            <p>{order.shippingAddress.line1} {order.shippingAddress.line2}</p>
            <p>{order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.pincode}</p>
            <p>Phone: {order.shippingAddress.phone}</p>
            <p className="mt-2">Payment: <strong>{order.paymentMethod} ({order.paymentStatus})</strong></p>
          </div>
          <dl className="space-y-1.5 text-sm">
            <div className="flex justify-between"><dt className="text-[#5F5754]">Subtotal</dt><dd>{formatINR(order.pricing.subtotal)}</dd></div>
            {order.pricing.couponDiscount > 0 && (
              <div className="flex justify-between text-emerald-700"><dt>Coupon ({order.pricing.couponCode})</dt><dd>−{formatINR(order.pricing.couponDiscount)}</dd></div>
            )}
            <div className="flex justify-between"><dt className="text-[#5F5754]">Shipping</dt><dd>{formatINR(order.pricing.shippingCharge)}</dd></div>
            {order.pricing.codCharge > 0 && (
              <div className="flex justify-between"><dt className="text-[#5F5754]">COD Fee</dt><dd>{formatINR(order.pricing.codCharge)}</dd></div>
            )}
            <div className="flex justify-between border-t border-[#E6DCD0] pt-2 text-base font-bold text-[#3B1642]">
              <dt>Grand Total</dt><dd>{formatINR(order.pricing.grandTotal)}</dd>
            </div>
          </dl>
        </div>

        {/* History */}
        <div className="no-print mt-6 border-t border-[#E6DCD0] pt-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#3B1642]">Activity History</p>
          <ul className="mt-3 space-y-2 text-xs text-[#5F5754]">
            {order.statusHistory.map((h, i) => (
              <li key={i} className="flex justify-between gap-4">
                <span><strong>{ORDER_STATUS_LABELS[h.status as OrderStatus] || h.status}</strong> — {h.note}</span>
                <span className="shrink-0 text-[#8A807A]">{formatDateTime(h.at)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Cancel / Return / Exchange Form */}
      {actionType && (
        <form onSubmit={submitReturn} className="no-print rounded-3xl border border-[#E6DCD0] bg-white p-6 shadow-editorial">
          <h3 className="font-display text-xl font-semibold text-[#3B1642]">
            {actionType === "CANCEL" ? "Cancel Order" : actionType === "RETURN" ? "Request Return" : "Request Size Exchange"}
          </h3>
          <div className="mt-4 space-y-3">
            <select
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm"
            >
              <option value="">Select reason...</option>
              <option value="Ordered wrong size">Ordered wrong size</option>
              <option value="Changed my mind">Changed my mind</option>
              <option value="Fit issue">Fit issue</option>
              <option value="Damaged or defective">Damaged or defective</option>
              <option value="Different item received">Different item received</option>
            </select>
            <textarea
              rows={3}
              placeholder="Additional notes (optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm"
            />
            <div className="flex gap-2">
              <button type="submit" className="rounded-full bg-[#3B1642] px-5 py-2 text-xs font-semibold text-white">
                Submit Request
              </button>
              <button type="button" onClick={() => setActionType(null)} className="rounded-full border border-[#E6DCD0] px-5 py-2 text-xs font-semibold">
                Close
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Review Modal */}
      {reviewProductId && (
        <form onSubmit={submitReview} className="no-print rounded-3xl border border-[#E6DCD0] bg-white p-6 shadow-editorial">
          <h3 className="font-display text-xl font-semibold text-[#3B1642]">Write Verified Buyer Review</h3>
          <div className="mt-4 space-y-3">
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} stars`}>
                  <Star className={`h-6 w-6 ${n <= rating ? "fill-[#E8892B] text-[#E8892B]" : "text-[#D4C7B8]"}`} />
                </button>
              ))}
            </div>
            <input placeholder="Headline (optional)" value={revTitle} onChange={(e) => setRevTitle(e.target.value)} className="w-full rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm" />
            <textarea required minLength={10} rows={3} placeholder="Share honest feedback on fabric, fit, and quality..." value={revComment} onChange={(e) => setRevComment(e.target.value)} className="w-full rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm" />
            <div className="flex gap-2">
              <button type="submit" className="rounded-full bg-[#E8892B] px-5 py-2 text-xs font-semibold text-[#2A0E30]">
                Submit Review
              </button>
              <button type="button" onClick={() => setReviewProductId(null)} className="rounded-full border border-[#E6DCD0] px-5 py-2 text-xs font-semibold">
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
