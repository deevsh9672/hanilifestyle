"use client";

import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { formatDate, formatINR } from "@/lib/format";
import { EmptyState } from "@/components/ui/EmptyState";

interface ReturnItem {
  _id: string;
  orderNumber: string;
  type: string;
  reason: string;
  status: string;
  refundAmount: number;
  createdAt: string;
}

export default function ReturnsPage() {
  const [returns, setReturns] = useState<ReturnItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/returns", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setReturns(d.returns ?? []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="skeleton-shimmer h-64 rounded-3xl" />;

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-[#3B1642]">Returns & Exchanges</h1>
      <div className="mt-6 space-y-3">
        {returns.length === 0 ? (
          <EmptyState
            icon={RotateCcw}
            title="No return requests"
            description="Cancel, return, or size exchange requests created from My Orders will appear here."
          />
        ) : (
          returns.map((r) => (
            <div key={r._id} className="rounded-2xl border border-[#E6DCD0] bg-white p-5 shadow-editorial">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-sm font-bold text-[#3B1642]">{r.orderNumber} · {r.type}</p>
                <span className="rounded-full bg-[#F3EDF5] px-3 py-1 text-xs font-semibold text-[#3B1642]">
                  {r.status}
                </span>
              </div>
              <p className="mt-1 text-sm text-[#5F5754]">Reason: {r.reason}</p>
              <p className="mt-1 text-xs text-[#8A807A]">
                Requested {formatDate(r.createdAt)}
                {r.refundAmount > 0 ? ` · Refund estimate: ${formatINR(r.refundAmount)}` : ""}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
