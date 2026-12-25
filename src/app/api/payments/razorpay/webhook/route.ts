import { NextRequest, NextResponse } from "next/server";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";
import { Payment } from "@/models/Payment";
import { Order } from "@/models/Order";

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature") || "";

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
  }

  if (!isMongoConfigured()) {
    return NextResponse.json({ ok: true });
  }

  const event = JSON.parse(rawBody) as {
    event?: string;
    payload?: { payment?: { entity?: { id?: string; order_id?: string; method?: string; error_description?: string } } };
  };
  const entity = event.payload?.payment?.entity;
  if (!entity?.order_id) {
    return NextResponse.json({ ok: true });
  }

  await connectDB();
  const payment = await Payment.findOne({ razorpayOrderId: entity.order_id });
  if (!payment) return NextResponse.json({ ok: true });

  if (event.event === "payment.captured") {
    payment.razorpayPaymentId = entity.id || payment.razorpayPaymentId;
    payment.method = entity.method || payment.method;
    payment.status = "CAPTURED";
    payment.signatureVerified = true;
    await payment.save();
    await Order.findByIdAndUpdate(payment.order, {
      $set: { paymentStatus: "PAID" },
    });
  } else if (event.event === "payment.failed") {
    payment.status = "FAILED";
    payment.failureReason = entity.error_description || "Payment failed";
    await payment.save();
    await Order.findByIdAndUpdate(payment.order, {
      $set: { paymentStatus: "FAILED" },
    });
  }

  return NextResponse.json({ ok: true });
}
