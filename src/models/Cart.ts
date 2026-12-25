import mongoose, { Schema, model, models } from "mongoose";

const CartItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    variantSku: { type: String, required: true, uppercase: true, trim: true },
    quantity: { type: Number, required: true, min: 1, max: 20, default: 1 },
  },
  { _id: false }
);

const CartSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", unique: true, sparse: true },
    guestToken: { type: String, unique: true, sparse: true },
    items: { type: [CartItemSchema], default: [] },
    couponCode: { type: String, default: null, uppercase: true, trim: true },
    expiresAt: { type: Date },
  },
  { timestamps: true }
);

CartSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const Cart = models.Cart || model("Cart", CartSchema);
export type CartDoc = mongoose.InferSchemaType<typeof CartSchema> & {
  _id: mongoose.Types.ObjectId;
};
