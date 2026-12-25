import { NextResponse } from "next/server";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { getStoreSettings } from "@/lib/data-service";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isMongoConfigured()) return NextResponse.json({ error: "Database not configured" }, { status: 503 });

  await connectDB();
  const settings = await getStoreSettings();
  const threshold = settings.lowStockThreshold ?? 5;

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const [todayAgg, totalOrders, chartRaw, topProducts, lowStock] = await Promise.all([
    Order.aggregate([
      { $match: { createdAt: { $gte: startOfToday }, orderStatus: { $ne: "CANCELLED" } } },
      { $group: { _id: null, sales: { $sum: "$pricing.grandTotal" }, orders: { $sum: 1 } } },
    ]),
    Order.countDocuments(),
    Order.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo }, orderStatus: { $ne: "CANCELLED" } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenue: { $sum: "$pricing.grandTotal" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Product.find({ isActive: true })
      .sort({ soldCount: -1 })
      .limit(5)
      .select("title slug minPrice soldCount totalStock")
      .lean(),
    Product.find({ isActive: true, totalStock: { $lte: threshold } })
      .sort({ totalStock: 1 })
      .limit(8)
      .select("title slug totalStock variants")
      .lean(),
  ]);

  return NextResponse.json({
    role: admin.role,
    todaySales: todayAgg[0]?.sales || 0,
    todayOrders: todayAgg[0]?.orders || 0,
    totalOrders,
    revenueChart: chartRaw.map((d) => ({
      date: d._id,
      revenue: d.revenue,
      orders: d.orders,
    })),
    topProducts,
    lowStock,
  });
}
