import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { Review } from "@/models/Review";
import { Product } from "@/models/Product";

const patchSchema = z.object({
  reviewId: z.string().min(1),
  status: z.enum(["APPROVED", "REJECTED", "PENDING"]),
  adminNote: z.string().max(300).optional().default(""),
});

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (admin.role !== "OWNER") return NextResponse.json({ error: "Owner access required" }, { status: 403 });
  if (!isMongoConfigured()) return NextResponse.json({ reviews: [] });

  await connectDB();
  const reviews = await Review.find()
    .sort({ createdAt: -1 })
    .populate("product", "title slug")
    .limit(100)
    .lean();
  return NextResponse.json({ reviews });
}

export async function PATCH(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (admin.role !== "OWNER") return NextResponse.json({ error: "Owner access required" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  await connectDB();
  const review = await Review.findByIdAndUpdate(
    parsed.data.reviewId,
    { $set: { status: parsed.data.status, adminNote: parsed.data.adminNote } },
    { new: true }
  );
  if (!review) return NextResponse.json({ error: "Review not found" }, { status: 404 });

  // Recalculate product rating strictly from APPROVED verified reviews
  const agg = await Review.aggregate([
    { $match: { product: review.product, status: "APPROVED" } },
    { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  await Product.findByIdAndUpdate(review.product, {
    $set: {
      ratingAvg: agg[0]?.avg ? Number(agg[0].avg.toFixed(2)) : 0,
      ratingCount: agg[0]?.count || 0,
    },
  });

  return NextResponse.json({ ok: true, review });
}
