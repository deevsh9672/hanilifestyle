import { NextRequest, NextResponse } from "next/server";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth";
import { Order } from "@/models/Order";
import { ReturnRequest } from "@/models/ReturnRequest";
import { Review } from "@/models/Review";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isMongoConfigured()) return NextResponse.json({ error: "Database not configured" }, { status: 503 });

  const { orderNumber } = await context.params;
  await connectDB();
  const order = await Order.findOne({ orderNumber, user: session.sub }).lean();
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  const [returns, reviews] = await Promise.all([
    ReturnRequest.find({ order: order._id }).sort({ createdAt: -1 }).lean(),
    Review.find({ order: order._id, user: session.sub }).lean(),
  ]);

  return NextResponse.json({
    order,
    returns,
    reviewedProductIds: reviews.map((r) => String(r.product)),
  });
}
