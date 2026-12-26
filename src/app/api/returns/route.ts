import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth";
import { returnRequestSchema } from "@/lib/validation";
import { buildOrderEmailHtml, sendEmail } from "@/lib/email";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { ReturnRequest } from "@/models/ReturnRequest";

export async function GET() {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isMongoConfigured()) return NextResponse.json({ returns: [] });

  await connectDB();
  const returns = await ReturnRequest.find({ user: session.sub }).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ returns });
}

export async function POST(req: NextRequest) {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isMongoConfigured()) return NextResponse.json({ error: "Database not configured" }, { status: 503 });

  const body = await req.json().catch(() => null);
  const parsed = returnRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid request" },
      { status: 400 }
    );
  }

  await connectDB();
  const order = await Order.findOne({ _id: parsed.data.orderId, user: session.sub });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  const { type, reason, customerNotes, items } = parsed.data;

  if (type === "CANCEL") {
    if (!["PLACED", "CONFIRMED", "PACKED"].includes(order.orderStatus)) {
      return NextResponse.json(
        { error: "Orders that have already shipped cannot be cancelled. Please request a return after delivery." },
        { status: 400 }
      );
    }

    const mongoSession = await mongoose.startSession();
    try {
      await mongoSession.withTransaction(async () => {
        // Atomically restock cancelled items
        for (const item of order.items) {
          await Product.findOneAndUpdate(
            { _id: item.product, "variants.sku": item.sku },
            {
              $inc: {
                "variants.$.stock": item.quantity,
                totalStock: item.quantity,
                soldCount: -item.quantity,
              },
            },
            { session: mongoSession }
          );
        }
        order.orderStatus = "CANCELLED";
        order.statusHistory.push({
          status: "CANCELLED",
          note: `Cancelled by customer: ${reason}`,
          changedBy: session.name,
          at: new Date(),
        });
        await order.save({ session: mongoSession });

        await ReturnRequest.create(
          [
            {
              order: order._id,
              orderNumber: order.orderNumber,
              user: session.sub,
              type: "CANCEL",
              reason,
              customerNotes,
              status: "APPROVED",
              refundAmount: order.paymentStatus === "PAID" ? order.pricing.grandTotal : 0,
              restocked: true,
              items: order.items.map((i: { product: unknown; title: string; sku: string; quantity: number }) => ({
                product: i.product,
                title: i.title,
                sku: i.sku,
                quantity: i.quantity,
              })),
            },
          ],
          { session: mongoSession }
        );
      });
    } finally {
      await mongoSession.endSession();
    }

    if (order.customerSnapshot?.email) {
      const mail = await sendEmail({
        to: order.customerSnapshot.email,
        subject: `Order Cancelled: ${order.orderNumber} — Hani Life Style`,
        html: buildOrderEmailHtml({
          customerName: order.customerSnapshot.name,
          orderNumber: order.orderNumber,
          status: "CANCELLED",
          grandTotal: order.pricing.grandTotal,
          paymentMethod: order.paymentMethod,
          items: order.items,
          pricing: order.pricing,
          note: `Cancellation reason: ${reason}. Reserved stock has been restored.`,
        }),
      });
      await Order.findByIdAndUpdate(order._id, {
        $push: { emailLog: { event: "CANCELLED", sentAt: new Date(), success: mail.success, error: mail.error || "" } },
      });
    }
    return NextResponse.json({ ok: true, message: "Order cancelled and stock restored." });
  }

  // Return / Exchange requires Delivered status
  if (order.orderStatus !== "DELIVERED") {
    return NextResponse.json(
      { error: "Returns and exchanges can only be requested after delivery." },
      { status: 400 }
    );
  }

  const reqItems = items.length
    ? items.map((it) => {
        const matched = order.items.find(
          (oi: { sku: string }) => oi.sku.toUpperCase() === it.sku.toUpperCase()
        );
        return {
          product: it.productId,
          title: matched?.title || "Item",
          sku: it.sku.toUpperCase(),
          quantity: it.quantity,
          exchangeSize: it.exchangeSize || "",
        };
      })
    : order.items.map((oi: { product: unknown; title: string; sku: string; quantity: number }) => ({
        product: oi.product,
        title: oi.title,
        sku: oi.sku,
        quantity: oi.quantity,
        exchangeSize: "",
      }));

  const doc = await ReturnRequest.create({
    order: order._id,
    orderNumber: order.orderNumber,
    user: session.sub,
    type,
    items: reqItems,
    reason,
    customerNotes,
    status: "REQUESTED",
    refundAmount: type === "RETURN" ? order.pricing.grandTotal : 0,
  });

  order.orderStatus = "RETURN_REQUESTED";
  order.statusHistory.push({
    status: "RETURN_REQUESTED",
    note: `${type} requested: ${reason}`,
    changedBy: session.name,
    at: new Date(),
  });
  await order.save();

  if (order.customerSnapshot?.email) {
    const mail = await sendEmail({
      to: order.customerSnapshot.email,
      subject: `${type} Requested: ${order.orderNumber} — Hani Life Style`,
      html: buildOrderEmailHtml({
        customerName: order.customerSnapshot.name,
        orderNumber: order.orderNumber,
        status: "RETURN_REQUESTED",
        grandTotal: order.pricing.grandTotal,
        items: order.items,
        note: `${type} reason: ${reason}. Our team will review your request within 24 hours.`,
      }),
    });
    order.emailLog.push({ event: "RETURN_REQUESTED", sentAt: new Date(), success: mail.success, error: mail.error || "" });
    await order.save();
  }

  return NextResponse.json({ ok: true, returnRequest: doc });
}
