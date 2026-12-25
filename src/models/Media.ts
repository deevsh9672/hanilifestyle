import mongoose, { Schema, model, models } from "mongoose";

const MediaSchema = new Schema(
  {
    filename: { type: String, required: true, trim: true },
    mimeType: {
      type: String,
      required: true,
      enum: ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"],
    },
    size: { type: Number, required: true, max: 4 * 1024 * 1024 },
    folder: { type: String, default: "products", trim: true },
    data: { type: Buffer, required: true },
    uploadedBy: { type: String, default: "" },
  },
  { timestamps: true }
);

export const Media = models.Media || model("Media", MediaSchema);
export type MediaDoc = mongoose.InferSchemaType<typeof MediaSchema> & {
  _id: mongoose.Types.ObjectId;
};
