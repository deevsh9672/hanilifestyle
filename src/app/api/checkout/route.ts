import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth";
import { checkoutSchema } from "@/lib/validation";
import { computePricingSummary } from "@/lib/pricing";
import { getStoreSettings } from "@/lib/data-service";
import { getRazorpayClient, isRazorpayConfigured } from "@/lib/razorpay";
import { buildOrderEmailHtml, sendEmail } from "@/lib/email";
import { Cart } from "@/models/Cart";
import { Product } from "@/models/Product";
import { Coupon } from "@/models/Coupon";
import { Order } from "@/models/Order";
import { Payment } from "@/models/Payment";
import { User } from "@/models/User";

function makeOrderNumber(prefix: string): string {
  const yr = new Date().getFullYear();
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${yr}-${rand}`;
}

export async function POST(req: NextRequest) {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      {
        error:
          "Database is not connected yet. Configure MONGODB_URI in .env to place real orders with transactional stock protection.",
      },
      { status: 503 }
    );
  }

  const sessionUser = await getCustomerSession();
  if (!sessionUser) {
    return NextResponse.json({ error: "Please sign in to place your order." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid checkout details" },
      { status: 400 }
    );
  }

  const { address, paymentMethod, couponCode } = parsed.data;
  await connectDB();

  const settings = await getStoreSettings();
  if (!settings.allowAllIndia && !settings.serviceablePincodes.includes(address.pincode)) {
    return NextResponse.json(
      { error: `Sorry, we do not currently deliver to pincode ${address.pincode}.` },
      { status: 400 }
    );
  }
  if (paymentMethod === "COD" && !settings.codEnabled) {
    return NextResponse.json(
      { error: "Cash on Delivery is currently disabled." },
      { status: 400 }
    );
  }
  if (paymentMethod === "RAZORPAY" && !isRazorpayConfigured()) {
    return NextResponse.json(
      { error: "Online payment gateway is not configured yet. Please select Cash on Delivery." },
      { status: 503 }
    );
  }

  const mongoSession = await mongoose.startSession();
  interface CreatedOrderInfo {
    _id: mongoose.Types.ObjectId;
    orderNumber: string;
    grandTotal: number;
    customerEmail: string;
    customerName: string;
    items: Array<{ title: string; colour: string; size: string; sku: string; quantity: number; lineTotal: number }>;
    shippingAddress: { fullName: string; phone: string; line1: string; line2: string; city: string; state: string; pincode: string };
    pricing: { subtotal: number; couponCode: string | null; couponDiscount: number; shippingCharge: number; codCharge: number };
  }
  let createdOrder: CreatedOrderInfo | null = null;
  let razorpayOrderId: string | null = null;

  try {
    await mongoSession.withTransaction(async () => {
      const userDoc = await User.findById(sessionUser.sub).session(mongoSession);
      if (!userDoc || userDoc.isBlocked) {
        throw new Error("Account is unavailable or blocked.");
      }

      const cartDoc = await Cart.findOne({ user: userDoc._id }).session(mongoSession);
      if (!cartDoc || !cartDoc.items.length) {
        throw new Error("Your cart is empty.");
      }

      const orderItems: Array<{
        product: mongoose.Types.ObjectId;
        title: string;
        slug: string;
        sku: string;
        colour: string;
        size: string;
        image: string;
        mrp: number;
        sellingPrice: number;
        quantity: number;
        lineTotal: number;
      }> = [];

      // Atomically validate & decrement variant stock inside transaction (prevents overselling)
      for (const item of cartDoc.items) {
        const skuUpper = String(item.variantSku).toUpperCase();
        const qty = Number(item.quantity);
        if (qty < 1) throw new Error("Invalid item quantity.");

        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: item.product,
            isActive: true,
            variants: { $elemMatch: { sku: skuUpper, stock: { $gte: qty } } },
          },
          {
            $inc: {
              "variants.$.stock": -qty,
              totalStock: -qty,
              soldCount: qty,
            },
          },
          { new: true, session: mongoSession }
        );

        if (!updatedProduct) {
          throw new Error(`Insufficient stock for SKU ${skuUpper}. Please review your cart.`);
        }

        const variant = updatedProduct.variants.find(
          (v: { sku: string }) => v.sku.toUpperCase() === skuUpper
        );
        orderItems.push({
          product: updatedProduct._id,
          title: updatedProduct.title,
          slug: updatedProduct.slug,
          sku: variant.sku,
          colour: variant.colour,
          size: variant.size,
          image: updatedProduct.images?.[0]?.url || "/images/cat-women.jpg",
          mrp: variant.mrp,
          sellingPrice: variant.sellingPrice,
          quantity: qty,
          lineTotal: variant.sellingPrice * qty,
        });
      }

      // Coupon validation & atomic usage increment
      const effectiveCouponCode = (couponCode || cartDoc.couponCode || "").trim().toUpperCase();
      let couponDoc = null;
      if (effectiveCouponCode) {
        couponDoc = await Coupon.findOne({ code: effectiveCouponCode }).session(mongoSession);
      }

      const pricing = computePricingSummary(orderItems, {
        coupon: couponDoc,
        paymentMethod,
        settings,
      });

      if (paymentMethod === "COD" && pricing.grandTotal > settings.maxCodAmount) {
        throw new Error(
          `Cash on Delivery is available up to ₹${settings.maxCodAmount.toLocaleString("en-IN")}.`
        );
      }

      if (couponDoc && pricing.couponCode) {
        const incResult = await Coupon.findOneAndUpdate(
          {
            _id: couponDoc._id,
            $or: [
              { usageLimit: 0 },
              { $expr: { $lt: ["$usedCount", "$usageLimit"] } },
            ],
          },
          { $inc: { usedCount: 1 } },
          { session: mongoSession, new: true }
        );
        if (!incResult) {
          throw new Error(`Coupon ${couponDoc.code} usage limit reached.`);
        }
      }

      const orderNumber = makeOrderNumber(settings.invoicePrefix || "HLS");
      const invoiceNumber = `INV-${orderNumber}`;
      const [order] = await Order.create(
        [
          {
            orderNumber,
            invoiceNumber,
            user: userDoc._id,
            customerSnapshot: {
              name: userDoc.name,
              email: userDoc.email || "",
              phone: userDoc.phone || address.phone,
            },
            items: orderItems,
            shippingAddress: {
              fullName: address.fullName,
              phone: address.phone,
              line1: address.line1,
              line2: address.line2 || "",
              landmark: address.landmark || "",
              city: address.city,
              state: address.state,
              pincode: address.pincode,
            },
            pricing: {
              mrpTotal: pricing.mrpTotal,
              subtotal: pricing.subtotal,
              productDiscount: pricing.productDiscount,
              couponCode: pricing.couponCode,
              couponDiscount: pricing.couponDiscount,
              shippingCharge: pricing.shippingCharge,
              codCharge: pricing.codCharge,
              grandTotal: pricing.grandTotal,
            },
            paymentMethod,
            paymentStatus: "PENDING",
            orderStatus: "PLACED",
            statusHistory: [
              {
                status: "PLACED",
                note:
                  paymentMethod === "COD"
                    ? "Order placed with Cash on Delivery."
                    : "Order created; awaiting Razorpay payment confirmation.",
                changedBy: userDoc.name,
                at: new Date(),
              },
            ],
          },
        ],
        { session: mongoSession }
      );

      if (paymentMethod === "RAZORPAY") {
        const rzp = getRazorpayClient();
        const rzpOrder = await rzp.orders.create({
          amount: Math.round(pricing.grandTotal * 100), // paise
          currency: "INR",
          receipt: orderNumber,
          notes: { orderId: String(order._id), orderNumber },
        });
        razorpayOrderId = rzpOrder.id;
      }

      await Payment.create(
        [
          {
            order: order._id,
            user: userDoc._id,
            gateway: paymentMethod,
            razorpayOrderId: razorpayOrderId || undefined,
            amount: pricing.grandTotal,
            currency: "INR",
            method: paymentMethod === "COD" ? "cod" : "online",
            status: "CREATED",
          },
        ],
        { session: mongoSession }
      );

      // Clear cart only after order succeeds
      cartDoc.items = [];
      cartDoc.couponCode = null;
      await cartDoc.save({ session: mongoSession });

      createdOrder = {
        _id: order._id,
        orderNumber,
        grandTotal: pricing.grandTotal,
        customerEmail: userDoc.email || "",
        customerName: userDoc.name,
        items: orderItems.map((it) => ({
          title: it.title,
          colour: it.colour,
          size: it.size,
          sku: it.sku,
          quantity: it.quantity,
          lineTotal: it.lineTotal,
        })),
        shippingAddress: {
          fullName: address.fullName,
          phone: address.phone,
          line1: address.line1,
          line2: address.line2 || "",
          city: address.city,
          state: address.state,
          pincode: address.pincode,
        },
        pricing: {
          subtotal: pricing.subtotal,
          couponCode: pricing.couponCode,
          couponDiscount: pricing.couponDiscount,
          shippingCharge: pricing.shippingCharge,
          codCharge: pricing.codCharge,
        },
      };
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not place order.";
    return NextResponse.json({ error: message }, { status: 400 });
  } finally {
    await mongoSession.endSession();
  }

  if (!createdOrder) {
    return NextResponse.json({ error: "Order creation failed" }, { status: 500 });
  }

  const finalOrder = createdOrder as CreatedOrderInfo;

  if (paymentMethod === "COD") {
    const logs: Array<{ event: string; sentAt: Date; success: boolean; error: string }> = [];
    if (finalOrder.customerEmail) {
      const mail = await sendEmail({
        to: finalOrder.customerEmail,
        subject: `Order Placed: ${finalOrder.orderNumber} — Hani Life Style`,
        html: buildOrderEmailHtml({
          customerName: finalOrder.customerName,
          orderNumber: finalOrder.orderNumber,
          status: "PLACED",
          grandTotal: finalOrder.grandTotal,
          paymentMethod: "Cash on Delivery (COD)",
          items: finalOrder.items,
          shippingAddress: finalOrder.shippingAddress,
          pricing: finalOrder.pricing,
          note: "Thank you for shopping with Hani Life Style! Our Sanganer store team will confirm and pack your order shortly.",
        }),
      });
      logs.push({
        event: "PLACED",
        sentAt: new Date(),
        success: mail.success,
        error: mail.error || "",
      });
    }
    const ownerEmail = process.env.OWNER_EMAIL || settings.email;
    if (ownerEmail && ownerEmail !== finalOrder.customerEmail) {
      const ownerMail = await sendEmail({
        to: ownerEmail,
        subject: `New COD Order: ${finalOrder.orderNumber} (${finalOrder.customerName})`,
        html: buildOrderEmailHtml({
          customerName: finalOrder.customerName,
          orderNumber: finalOrder.orderNumber,
          status: "PLACED",
          grandTotal: finalOrder.grandTotal,
          paymentMethod: "Cash on Delivery (COD)",
          items: finalOrder.items,
          shippingAddress: finalOrder.shippingAddress,
          pricing: finalOrder.pricing,
          isOwnerCopy: true,
        }),
      });
      logs.push({
        event: "OWNER_NEW_ORDER",
        sentAt: new Date(),
        success: ownerMail.success,
        error: ownerMail.error || "",
      });
    }
    if (logs.length > 0) {
      await Order.findByIdAndUpdate(finalOrder._id, {
        $push: { emailLog: { $each: logs } },
      });
    }
  }

  return NextResponse.json({
    ok: true,
    orderNumber: finalOrder.orderNumber,
    grandTotal: finalOrder.grandTotal,
    paymentMethod,
    ...(razorpayOrderId
      ? {
          razorpay: {
            keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID,
            orderId: razorpayOrderId,
            amountPaise: Math.round(finalOrder.grandTotal * 100),
            currency: "INR",
          },
        }
      : {}),
  });
}
