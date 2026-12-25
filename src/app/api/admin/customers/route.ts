import { NextRequest, NextResponse } from "next/server";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { User } from "@/models/User";
import { Order } from "@/models/Order";

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (admin.role !== "OWNER") return NextResponse.json({ error: "Owner access required" }, { status: 403 });
  if (!isMongoConfigured()) return NextResponse.json({ customers: [] });

  await connectDB();
  const [customers, orderCounts] = await Promise.all([
    User.find({ role: "CUSTOMER" })
      .sort({ createdAt: -1 })
      .select("name email phone isBlocked createdAt lastLoginAt")
      .limit(200)
      .lean(),
    Order.aggregate([
      {
        $group: {
          _id: "$user",
          orders: { $sum: 1 },
          spent: { $sum: "$pricing.grandTotal" },
        },
      },
    ]),
  ]);

  const statsMap = new Map(
    orderCounts.map((o) => [String(o._id), { orders: o.orders, spent: o.spent }])
  );

  return NextResponse.json({
    customers: customers.map((c) => ({
      ...c,
      orderCount: statsMap.get(String(c._id))?.orders || 0,
      totalSpent: statsMap.get(String(c._id))?.spent || 0,
    })),
  });
}

export async function PATCH(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (admin.role !== "OWNER") return NextResponse.json({ error: "Owner access required" }, { status: 403 });

  const body = await req.json().catch(() => null);
  if (!body?.userId || typeof body.isBlocked !== "boolean") {
    return NextResponse.json({ error: "userId and isBlocked required" }, { status: 400 });
  }
  await connectDB();
  await User.findOneAndUpdate(
    { _id: body.userId, role: "CUSTOMER" },
    { $set: { isBlocked: body.isBlocked } }
  );
  return NextResponse.json({ ok: true });
}
