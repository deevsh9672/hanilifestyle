import mongoose, { Schema, model, models } from "mongoose";

const SettingsSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "STORE_SETTINGS" },
    storeName: { type: String, default: "Hani Life Style" },
    tagline: { type: String, default: "Family Wears | New Collection" },
    phone: { type: String, default: "+91 8824638410" },
    whatsapp: { type: String, default: "918824638410" },
    email: { type: String, default: "care@hanilifestyle.com" },
    addressLines: {
      type: [String],
      default: ["Hani Life Style, Main Market", "Sanganer, Jaipur, Rajasthan 302029"],
    },
    city: { type: String, default: "Jaipur" },
    state: { type: String, default: "Rajasthan" },
    pincode: { type: String, default: "302029" },
    mapEmbedUrl: {
      type: String,
      default:
        "https://www.google.com/maps?q=Sanganer,+Jaipur,+Rajasthan+302029,+India&output=embed",
    },
    storeHours: { type: String, default: "Open Daily: 10:30 AM – 9:30 PM" },
    socialLinks: {
      instagram: { type: String, default: "" },
      facebook: { type: String, default: "" },
      youtube: { type: String, default: "" },
    },
    shippingCharge: { type: Number, default: 79, min: 0 },
    freeShippingThreshold: { type: Number, default: 1499, min: 0 },
    codEnabled: { type: Boolean, default: true },
    codCharge: { type: Number, default: 49, min: 0 },
    maxCodAmount: { type: Number, default: 10000, min: 0 },
    allowAllIndia: { type: Boolean, default: true },
    serviceablePincodes: {
      type: [String],
      default: [
        "302029",
        "302020",
        "302018",
        "302015",
        "302001",
        "302004",
        "302012",
        "302017",
        "302019",
        "302033",
      ],
    },
    gstNumber: { type: String, default: "" },
    invoicePrefix: { type: String, default: "HLS" },
    emailSenderName: { type: String, default: "Hani Life Style" },
    lowStockThreshold: { type: Number, default: 5, min: 0 },
  },
  { timestamps: true }
);

export const Settings = models.Settings || model("Settings", SettingsSchema);
export type SettingsDoc = mongoose.InferSchemaType<typeof SettingsSchema> & {
  _id: mongoose.Types.ObjectId;
};
