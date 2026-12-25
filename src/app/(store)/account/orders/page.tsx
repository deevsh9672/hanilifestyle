"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package } from "lucide-react";
import { ORDER_STATUS_LABELS, ORDER_STATUS_STYLES, type OrderStatus } from "@/lib/constants";
import { formatDate, formatINR } from "@/lib/format";
import { EmptyState } from "@/components/ui/EmptyState";

interface OrderSummary {
  _id: string;
  orderNumber: string;
  createdAt: string;
  orderStatus: OrderStatus;
  paymentMethod: string;
  paymentStatus: string;
  pricing: { grandTotal: number };
  items: Array<{ title: string; quantity: number }>;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/orders", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setOrders(d.orders ?? []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="skeleton-shimmer h-64 rounded-3xl" />;

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-[#3B1642]">My Orders</h1>
      <div className="mt-6 space-y-4">
        {orders.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No orders yet"
            description="When you place an order, you'll be able to track its journey and download invoices here."
            actionLabel="Shop Now"
            actionHref="/shop"
          />
        ) : (
          orders.map((order) => (
            <Link
              key={order._id}
              href={`/account/orders/${order.orderNumber}`}
              className="block rounded-2xl border border-[#E6DCD0] bg-white p-5 shadow-editorial transition hover:border-[#3B1642]/40"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-sm font-bold text-[#3B1642]">{order.orderNumber}</p>
                  <p className="text-xs text-[#8A807A]">{formatDate(order.createdAt)}</p>
                </div>
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                    ORDER_STATUS_STYLES[order.orderStatus]
                  }`}
                >
                  {ORDER_STATUS_LABELS[order.orderStatus]}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-[#F2EADF] pt-3 text-sm">
                <p className="truncate text-[#5F5754]">
                  {order.items.map((i) => `${i.title} ×${i.quantity}`).join(", ")}
                </p>
                <p className="shrink-0 font-bold text-[#3B1642]">
                  {formatINR(order.pricing.grandTotal)}
                </p>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
