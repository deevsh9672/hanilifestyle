"use client";

import { useEffect, useState } from "react";
import { Printer } from "lucide-react";
import {
  ALL_ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  type OrderStatus,
} from "@/lib/constants";
import { formatDate, formatINR } from "@/lib/format";

interface AdminOrder {
  _id: string;
  orderNumber: string;
  createdAt: string;
  orderStatus: OrderStatus;
  paymentMethod: string;
  paymentStatus: string;
  customerSnapshot: { name: string; email?: string; phone?: string };
  pricing: { grandTotal: number };
  items: Array<{ title: string; sku: string; quantity: number; size: string; colour: string; lineTotal: number }>;
  shippingAddress: { fullName: string; phone: string; line1: string; city: string; state: string; pincode: string };
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [filter, setFilter] = useState("ALL");
  const [printOrder, setPrintOrder] = useState<AdminOrder | null>(null);

  async function load(status = filter) {
    const res = await fetch(`/api/admin/orders?status=${status}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setOrders(data.orders ?? []);
    }
  }

  useEffect(() => {
    load(filter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  async function updateStatus(orderId: string, orderStatus: string) {
    await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, orderStatus }),
    });
    load(filter);
  }

  function handlePrintSlip(order: AdminOrder) {
    setPrintOrder(order);
    setTimeout(() => window.print(), 150);
  }

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold text-[#3B1642]">Orders</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-full border border-[#E6DCD0] bg-white px-4 py-2 text-xs font-semibold"
        >
          <option value="ALL">All Statuses</option>
          {ALL_ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{ORDER_STATUS_LABELS[s]}</option>
          ))}
        </select>
      </div>

      <div className="no-print overflow-x-auto rounded-3xl border border-[#E6DCD0] bg-white shadow-editorial">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#E6DCD0] text-xs uppercase text-[#8A807A]">
              <th className="px-5 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Slip / Invoice</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2EADF]">
            {orders.map((o) => (
              <tr key={o._id}>
                <td className="px-5 py-3">
                  <p className="font-mono text-xs font-bold text-[#3B1642]">{o.orderNumber}</p>
                  <p className="text-[11px] text-[#8A807A]">{formatDate(o.createdAt)}</p>
                </td>
                <td className="px-4 py-3 text-xs">
                  <p className="font-semibold text-[#222222]">{o.customerSnapshot?.name}</p>
                  <p className="text-[#8A807A]">{o.customerSnapshot?.phone}</p>
                </td>
                <td className="px-4 py-3 text-xs">
                  {o.paymentMethod} · <span className="font-semibold">{o.paymentStatus}</span>
                </td>
                <td className="px-4 py-3 font-semibold text-[#3B1642]">
                  {formatINR(o.pricing?.grandTotal || 0)}
                </td>
                <td className="px-4 py-3">
                  <select
                    value={o.orderStatus}
                    onChange={(e) => updateStatus(o._id, e.target.value)}
                    className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${ORDER_STATUS_STYLES[o.orderStatus]}`}
                  >
                    {ALL_ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>{ORDER_STATUS_LABELS[s]}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handlePrintSlip(o)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#E6DCD0] px-3 py-1 text-xs font-semibold text-[#3B1642]"
                  >
                    <Printer className="h-3.5 w-3.5" /> Print
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Printable Invoice & Packing Slip */}
      {printOrder && (
        <div className="hidden print:block rounded-2xl border border-black p-6 text-sm">
          <h2 className="text-xl font-bold">Hani Life Style — Invoice & Packing Slip</h2>
          <p>Order: {printOrder.orderNumber} | Date: {formatDate(printOrder.createdAt)}</p>
          <p className="mt-2 font-semibold">Ship To:</p>
          <p>{printOrder.shippingAddress.fullName} ({printOrder.shippingAddress.phone})</p>
          <p>{printOrder.shippingAddress.line1}, {printOrder.shippingAddress.city}, {printOrder.shippingAddress.state} - {printOrder.shippingAddress.pincode}</p>
          <table className="mt-4 w-full border-t border-black text-left">
            <thead><tr><th className="py-1">Item</th><th>SKU</th><th>Qty</th><th className="text-right">Total</th></tr></thead>
            <tbody>
              {printOrder.items.map((it) => (
                <tr key={it.sku}>
                  <td className="py-1">{it.title} ({it.colour}/{it.size})</td>
                  <td>{it.sku}</td>
                  <td>{it.quantity}</td>
                  <td className="text-right">{formatINR(it.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 text-right text-lg font-bold">Total: {formatINR(printOrder.pricing.grandTotal)} ({printOrder.paymentMethod})</p>
        </div>
      )}
    </div>
  );
}
