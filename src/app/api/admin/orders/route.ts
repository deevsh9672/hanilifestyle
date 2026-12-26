import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { ALL_ORDER_STATUSES, type OrderStatus } from "@/lib/constants";
import { buildOrderEmailHtml, sendEmail } from "@/lib/email";
import { Order } from "@/models/Order";

const updateSchema = z.object({
  orderId: z.string().min(1),
  orderStatus: z.enum(ALL_ORDER_STATUSES),
  note: z.string().trim().max(300).optional().default(""),
  courier: z.string().trim().optional(),
  awbNumber: z.string().trim().optional(),
});

export async function GET(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isMongoConfigured()) return NextResponse.json({ orders: [] });

  await connectDB();
  const status = req.nextUrl.searchParams.get("status");
  const filter = status && status !== "ALL" ? { orderStatus: status } : {};
  const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(100).lean();
  return NextResponse.json({ orders });
}

export async function PATCH(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid order update" }, { status: 400 });
  }

  await connectDB();
  const order = await Order.findById(parsed.data.orderId);
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  order.orderStatus = parsed.data.orderStatus;
  if (parsed.data.courier !== undefined) order.tracking.courier = parsed.data.courier;
  if (parsed.data.awbNumber !== undefined) order.tracking.awbNumber = parsed.data.awbNumber;
  if (parsed.data.orderStatus === "DELIVERED" && order.paymentMethod === "COD") {
    order.paymentStatus = "PAID";
  }

  order.statusHistory.push({
    status: parsed.data.orderStatus,
    note: parsed.data.note || `Updated to ${parsed.data.orderStatus}`,
    changedBy: `${admin.name} (${admin.role})`,
    at: new Date(),
  });

  // Email update at each main step
  const emailEvents = [
    "CONFIRMED",
    "PACKED",
    "SHIPPED",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "CANCELLED",
    "REFUNDED",
  ];
  if (emailEvents.includes(parsed.data.orderStatus) && order.customerSnapshot?.email) {
    const mail = await sendEmail({
      to: order.customerSnapshot.email,
      subject: `Order ${order.orderNumber}: ${parsed.data.orderStatus.replace(/_/g, " ")} — Hani Life Style`,
      html: buildOrderEmailHtml({
        customerName: order.customerSnapshot.name,
        orderNumber: order.orderNumber,
        status: parsed.data.orderStatus as OrderStatus,
        grandTotal: order.pricing.grandTotal,
        paymentMethod: `${order.paymentMethod} (${order.paymentStatus})`,
        items: order.items,
        shippingAddress: order.shippingAddress,
        pricing: order.pricing,
        courier: order.tracking?.courier,
        awbNumber: order.tracking?.awbNumber,
        note: parsed.data.note || undefined,
      }),
    });
    order.emailLog.push({
      event: parsed.data.orderStatus,
      sentAt: new Date(),
      success: mail.success,
      error: mail.error || "",
    });
  }

  await order.save();
  return NextResponse.json({ ok: true, order });
}
