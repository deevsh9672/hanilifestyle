import mongoose, { Schema, model, models } from "mongoose";

const ReviewSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    userName: { type: String, required: true, trim: true },
    order: { type: Schema.Types.ObjectId, ref: "Order", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, default: "", trim: true, maxlength: 120 },
    comment: { type: String, required: true, trim: true, maxlength: 1500 },
    images: { type: [String], default: [] },
    isVerifiedPurchase: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING",
      index: true,
    },
    adminNote: { type: String, default: "" },
  },
  { timestamps: true }
);

ReviewSchema.index({ product: 1, user: 1, order: 1 }, { unique: true });
ReviewSchema.index({ product: 1, status: 1, createdAt: -1 });

export const Review = models.Review || model("Review", ReviewSchema);
export type ReviewDoc = mongoose.InferSchemaType<typeof ReviewSchema> & {
  _id: mongoose.Types.ObjectId;
};
