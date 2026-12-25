import mongoose, { Schema, model, models } from "mongoose";

const WishlistSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    products: { type: [Schema.Types.ObjectId], ref: "Product", default: [] },
  },
  { timestamps: true }
);

export const Wishlist = models.Wishlist || model("Wishlist", WishlistSchema);
export type WishlistDoc = mongoose.InferSchemaType<typeof WishlistSchema> & {
  _id: mongoose.Types.ObjectId;
};
