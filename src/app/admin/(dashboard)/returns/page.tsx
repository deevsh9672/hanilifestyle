"use client";

import { useEffect, useState } from "react";
import { formatDate, formatINR } from "@/lib/format";

interface ReturnRow {
  _id: string;
  orderNumber: string;
  type: string;
  reason: string;
  status: string;
  refundAmount: number;
  restocked: boolean;
  createdAt: string;
}

export default function AdminReturnsPage() {
  const [returns, setReturns] = useState<ReturnRow[]>([]);

  async function load() {
    const res = await fetch("/api/admin/returns", { cache: "no-store" });
    if (res.ok) setReturns((await res.json()).returns ?? []);
  }
  useEffect(() => { load(); }, []);

  async function update(returnId: string, status: string, restock = false) {
    await fetch("/api/admin/returns", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ returnId, status, restock }),
    });
    load();
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-semibold text-[#3B1642]">Returns & Refunds</h1>
      <div className="space-y-3">
        {returns.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#D9CCBC] bg-white p-10 text-center text-sm text-[#5F5754]">
            No return or exchange requests yet.
          </div>
        ) : (
          returns.map((r) => (
            <div key={r._id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E6DCD0] bg-white p-5 shadow-editorial">
              <div>
                <p className="font-mono text-sm font-bold text-[#3B1642]">{r.orderNumber} · {r.type}</p>
                <p className="text-xs text-[#5F5754]">Reason: {r.reason} · {formatDate(r.createdAt)}</p>
                {r.refundAmount > 0 && <p className="text-xs font-semibold text-[#C96E16]">Refund: {formatINR(r.refundAmount)}</p>}
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-[#F3EDF5] px-3 py-1 text-xs font-semibold text-[#3B1642]">{r.status}</span>
                {r.status === "REQUESTED" && (
                  <>
                    <button type="button" onClick={() => update(r._id, "APPROVED")} className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white">Approve</button>
                    <button type="button" onClick={() => update(r._id, "REJECTED")} className="rounded-full bg-rose-600 px-3 py-1 text-xs font-semibold text-white">Reject</button>
                  </>
                )}
                {r.status === "APPROVED" && (
                  <button type="button" onClick={() => update(r._id, "RECEIVED", true)} className="rounded-full bg-[#3B1642] px-3 py-1 text-xs font-semibold text-white">Mark Received & Restock</button>
                )}
                {r.status === "RECEIVED" && (
                  <button type="button" onClick={() => update(r._id, "REFUNDED", true)} className="rounded-full bg-[#E8892B] px-3 py-1 text-xs font-semibold text-[#2A0E30]">Mark Refunded</button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
