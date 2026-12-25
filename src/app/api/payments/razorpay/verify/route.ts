import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth";
import { verifyRazorpayPaymentSignature } from "@/lib/razorpay";
import { buildOrderEmailHtml, sendEmail } from "@/lib/email";
import { Order } from "@/models/Order";
import { Payment } from "@/models/Payment";

const verifySchema = z.object({
  orderNumber: z.string().min(1),
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

export async function POST(req: NextRequest) {
  const session = await getCustomerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payment verification data" }, { status: 400 });
  }

  const { orderNumber, razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;
  const isValid = verifyRazorpayPaymentSignature({
    razorpayOrderId: razorpay_order_id,
    razorpayPaymentId: razorpay_payment_id,
    razorpaySignature: razorpay_signature,
  });

  if (!isValid) {
    return NextResponse.json({ error: "Invalid Razorpay payment signature" }, { status: 400 });
  }

  await connectDB();
  const order = await Order.findOne({ orderNumber, user: session.sub });
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const payment = await Payment.findOne({ order: order._id, razorpayOrderId: razorpay_order_id });
  if (!payment) {
    return NextResponse.json({ error: "Payment record mismatch" }, { status: 400 });
  }

  payment.razorpayPaymentId = razorpay_payment_id;
  payment.signatureVerified = true;
  payment.status = "CAPTURED";
  await payment.save();

  order.paymentStatus = "PAID";
  order.orderStatus = "CONFIRMED";
  order.statusHistory.push({
    status: "CONFIRMED",
    note: `Online payment verified (Razorpay ID: ${razorpay_payment_id}).`,
    changedBy: "RAZORPAY",
    at: new Date(),
  });
  await order.save();

  if (order.customerSnapshot?.email) {
    const mail = await sendEmail({
      to: order.customerSnapshot.email,
      subject: `Payment Confirmed: ${order.orderNumber} — Hani Life Style`,
      html: buildOrderEmailHtml({
        customerName: order.customerSnapshot.name,
        orderNumber: order.orderNumber,
        status: "CONFIRMED",
        grandTotal: order.pricing.grandTotal,
        note: "Your payment has been verified and our team in Sanganer is preparing your order.",
      }),
    });
    order.emailLog.push({
      event: "CONFIRMED",
      sentAt: new Date(),
      success: mail.success,
      error: mail.error || "",
    });
    await order.save();
  }

  return NextResponse.json({ ok: true, orderNumber: order.orderNumber });
}
