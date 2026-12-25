import { NextResponse } from "next/server";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth";
import { Order } from "@/models/Order";

export async function GET() {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isMongoConfigured()) return NextResponse.json({ orders: [] });

  await connectDB();
  const orders = await Order.find({ user: session.sub })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  return NextResponse.json({ orders });
}
