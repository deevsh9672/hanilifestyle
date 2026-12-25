import mongoose, { Schema, model, models } from "mongoose";

const BannerSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: "", trim: true },
    badge: { type: String, default: "", trim: true },
    ctaText: { type: String, default: "Shop Now", trim: true },
    ctaLink: { type: String, default: "/shop", trim: true },
    desktopImage: {
      url: { type: String, required: true },
      publicId: { type: String, default: "" },
    },
    mobileImage: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    placement: {
      type: String,
      enum: ["HERO", "PROMO", "FESTIVE", "WEDDING", "OFFER"],
      default: "HERO",
    },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    startsAt: { type: Date },
    endsAt: { type: Date },
  },
  { timestamps: true }
);

BannerSchema.index({ placement: 1, isActive: 1, sortOrder: 1 });

export const Banner = models.Banner || model("Banner", BannerSchema);
export type BannerDoc = mongoose.InferSchemaType<typeof BannerSchema> & {
  _id: mongoose.Types.ObjectId;
};
