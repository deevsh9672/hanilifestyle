import mongoose, { Schema, model, models } from "mongoose";

const ReturnItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    title: { type: String, required: true },
    sku: { type: String, required: true, uppercase: true },
    quantity: { type: Number, required: true, min: 1 },
    exchangeSize: { type: String, default: "" },
  },
  { _id: false }
);

const ReturnRequestSchema = new Schema(
  {
    order: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    orderNumber: { type: String, required: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: {
      type: String,
      enum: ["CANCEL", "RETURN", "EXCHANGE"],
      required: true,
    },
    items: { type: [ReturnItemSchema], default: [] },
    reason: { type: String, required: true, trim: true },
    customerNotes: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["REQUESTED", "APPROVED", "REJECTED", "RECEIVED", "REFUNDED"],
      default: "REQUESTED",
      index: true,
    },
    refundAmount: { type: Number, default: 0, min: 0 },
    adminNote: { type: String, default: "" },
    restocked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

ReturnRequestSchema.index({ status: 1, createdAt: -1 });

export const ReturnRequest =
  models.ReturnRequest || model("ReturnRequest", ReturnRequestSchema);
export type ReturnRequestDoc = mongoose.InferSchemaType<typeof ReturnRequestSchema> & {
  _id: mongoose.Types.ObjectId;
};
