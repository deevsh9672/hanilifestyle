import { NextRequest, NextResponse } from "next/server";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { buildCsv } from "@/lib/csv";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";

export async function GET(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (admin.role !== "OWNER") return NextResponse.json({ error: "Owner access required" }, { status: 403 });
  if (!isMongoConfigured()) return NextResponse.json({ error: "Database not configured" }, { status: 503 });

  await connectDB();
  const type = req.nextUrl.searchParams.get("type") || "sales";
  const format = req.nextUrl.searchParams.get("format") || "json";

  if (type === "stock") {
    const products = await Product.find().sort({ totalStock: 1 }).lean();
    const rows = products.flatMap((p) =>
      (p.variants || []).map((v: { sku: string; colour: string; size: string; mrp: number; sellingPrice: number; stock: number }) => [
        p.title,
        p.categoryName,
        v.sku,
        v.colour,
        v.size,
        v.mrp,
        v.sellingPrice,
        v.stock,
      ])
    );
    if (format === "csv") {
      const csv = buildCsv(
        ["Product", "Category", "SKU", "Colour", "Size", "MRP", "SellingPrice", "Stock"],
        rows
      );
      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="hani-stock-report.csv"',
        },
      });
    }
    return NextResponse.json({ rows });
  }

  // Sales report
  const orders = await Order.find().sort({ createdAt: -1 }).limit(500).lean();
  const rows = orders.map((o) => [
    o.orderNumber,
    new Date(o.createdAt).toISOString().slice(0, 10),
    o.customerSnapshot?.name || "",
    o.paymentMethod,
    o.paymentStatus,
    o.orderStatus,
    o.pricing?.subtotal || 0,
    o.pricing?.couponDiscount || 0,
    o.pricing?.shippingCharge || 0,
    o.pricing?.grandTotal || 0,
  ]);
  if (format === "csv") {
    const csv = buildCsv(
      [
        "OrderNumber",
        "Date",
        "Customer",
        "PaymentMethod",
        "PaymentStatus",
        "OrderStatus",
        "Subtotal",
        "CouponDiscount",
        "Shipping",
        "GrandTotal",
      ],
      rows
    );
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="hani-sales-report.csv"',
      },
    });
  }
  return NextResponse.json({ rows });
}
