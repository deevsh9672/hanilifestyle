import { NextRequest, NextResponse } from "next/server";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth";
import { reviewSchema } from "@/lib/validation";
import { Order } from "@/models/Order";
import { Review } from "@/models/Review";

export async function POST(req: NextRequest) {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: "Please sign in to submit a review." }, { status: 401 });
  if (!isMongoConfigured()) return NextResponse.json({ error: "Database not configured" }, { status: 503 });

  const body = await req.json().catch(() => null);
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid review" },
      { status: 400 }
    );
  }

  await connectDB();
  // Verify user actually received this product in a DELIVERED order
  const order = await Order.findOne({
    _id: parsed.data.orderId,
    user: session.sub,
    orderStatus: "DELIVERED",
    "items.product": parsed.data.productId,
  }).lean();

  if (!order) {
    return NextResponse.json(
      { error: "Only verified buyers with a delivered order can review this product." },
      { status: 403 }
    );
  }

  try {
    const review = await Review.create({
      product: parsed.data.productId,
      user: session.sub,
      userName: session.name,
      order: parsed.data.orderId,
      rating: parsed.data.rating,
      title: parsed.data.title,
      comment: parsed.data.comment,
      isVerifiedPurchase: true,
      status: "PENDING", // moderated by admin before publishing
    });
    return NextResponse.json({
      ok: true,
      message: "Thank you! Your verified review is pending moderation.",
      review,
    });
  } catch (err: unknown) {
    if ((err as { code?: number })?.code === 11000) {
      return NextResponse.json(
        { error: "You have already reviewed this product for this order." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: "Could not save review" }, { status: 500 });
  }
}
