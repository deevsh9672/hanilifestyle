"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";

interface ReviewRow {
  _id: string;
  userName: string;
  rating: number;
  title?: string;
  comment: string;
  status: string;
  product?: { title?: string };
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<ReviewRow[]>([]);

  async function load() {
    const res = await fetch("/api/admin/reviews", { cache: "no-store" });
    if (res.ok) setReviews((await res.json()).reviews ?? []);
  }
  useEffect(() => { load(); }, []);

  async function moderate(reviewId: string, status: "APPROVED" | "REJECTED") {
    await fetch("/api/admin/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reviewId, status }),
    });
    load();
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-semibold text-[#3B1642]">Review Moderation</h1>
      <div className="space-y-3">
        {reviews.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#D9CCBC] bg-white p-10 text-center text-sm text-[#5F5754]">
            No verified buyer reviews pending moderation.
          </div>
        ) : (
          reviews.map((r) => (
            <div key={r._id} className="rounded-2xl border border-[#E6DCD0] bg-white p-5 shadow-editorial">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-[#3B1642]">{r.product?.title || "Product"}</p>
                  <p className="flex items-center gap-1 text-xs text-[#C96E16]">
                    <Star className="h-3.5 w-3.5 fill-[#E8892B]" /> {r.rating}/5 by {r.userName}
                  </p>
                </div>
                <span className="rounded-full bg-[#F3EDF5] px-3 py-1 text-xs font-semibold">{r.status}</span>
              </div>
              <p className="mt-2 text-sm text-[#423B39]">{r.comment}</p>
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={() => moderate(r._id, "APPROVED")} className="rounded-full bg-emerald-600 px-3.5 py-1 text-xs font-semibold text-white">Approve</button>
                <button type="button" onClick={() => moderate(r._id, "REJECTED")} className="rounded-full bg-rose-600 px-3.5 py-1 text-xs font-semibold text-white">Reject</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
