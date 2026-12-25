import mongoose, { Schema, model, models } from "mongoose";
import { ALL_ORDER_STATUSES } from "@/lib/constants";

const OrderItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    title: { type: String, required: true },
    slug: { type: String, required: true },
    sku: { type: String, required: true, uppercase: true },
    colour: { type: String, required: true },
    size: { type: String, required: true },
    image: { type: String, default: "" },
    mrp: { type: Number, required: true },
    sellingPrice: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true },
  },
  { _id: false }
);

const OrderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    invoiceNumber: { type: String, unique: true, sparse: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    customerSnapshot: {
      name: { type: String, required: true },
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
    },
    items: { type: [OrderItemSchema], required: true },
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      line1: { type: String, required: true },
      line2: { type: String, default: "" },
      landmark: { type: String, default: "" },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
    },
    pricing: {
      mrpTotal: { type: Number, required: true },
      subtotal: { type: Number, required: true },
      productDiscount: { type: Number, default: 0 },
      couponCode: { type: String, default: null },
      couponDiscount: { type: Number, default: 0 },
      shippingCharge: { type: Number, default: 0 },
      codCharge: { type: Number, default: 0 },
      grandTotal: { type: Number, required: true },
    },
    paymentMethod: {
      type: String,
      enum: ["RAZORPAY", "COD"],
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ["PENDING", "PAID", "FAILED", "REFUNDED", "PARTIAL_REFUND"],
      default: "PENDING",
      index: true,
    },
    orderStatus: {
      type: String,
      enum: ALL_ORDER_STATUSES,
      default: "PLACED",
      index: true,
    },
    statusHistory: [
      {
        status: { type: String, required: true },
        note: { type: String, default: "" },
        changedBy: { type: String, default: "SYSTEM" },
        at: { type: Date, default: Date.now },
      },
    ],
    tracking: {
      courier: { type: String, default: "" },
      awbNumber: { type: String, default: "" },
      trackingUrl: { type: String, default: "" },
      expectedDelivery: { type: String, default: "" },
    },
    emailLog: [
      {
        event: { type: String, required: true },
        sentAt: { type: Date, default: Date.now },
        success: { type: Boolean, default: false },
        error: { type: String, default: "" },
      },
    ],
  },
  { timestamps: true }
);

OrderSchema.index({ user: 1, createdAt: -1 });
OrderSchema.index({ orderStatus: 1, createdAt: -1 });
OrderSchema.index({ createdAt: -1 });

export const Order = models.Order || model("Order", OrderSchema);
export type OrderDoc = mongoose.InferSchemaType<typeof OrderSchema> & {
  _id: mongoose.Types.ObjectId;
};
