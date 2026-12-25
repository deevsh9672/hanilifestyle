import mongoose, { Schema, model, models } from "mongoose";

const RefundRecordSchema = new Schema(
  {
    razorpayRefundId: { type: String, default: "" },
    amount: { type: Number, required: true },
    reason: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const PaymentSchema = new Schema(
  {
    order: { type: Schema.Types.ObjectId, ref: "Order", required: true, unique: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    gateway: { type: String, enum: ["RAZORPAY", "COD"], required: true },
    razorpayOrderId: { type: String, unique: true, sparse: true },
    razorpayPaymentId: { type: String, unique: true, sparse: true },
    signatureVerified: { type: Boolean, default: false },
    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    method: { type: String, default: "cod" },
    status: {
      type: String,
      enum: ["CREATED", "AUTHORIZED", "CAPTURED", "FAILED", "REFUNDED"],
      default: "CREATED",
    },
    refunds: { type: [RefundRecordSchema], default: [] },
    failureReason: { type: String, default: "" },
  },
  { timestamps: true }
);

export const Payment = models.Payment || model("Payment", PaymentSchema);
export type PaymentDoc = mongoose.InferSchemaType<typeof PaymentSchema> & {
  _id: mongoose.Types.ObjectId;
};
