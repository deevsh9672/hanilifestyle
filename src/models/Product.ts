import mongoose, { Schema, model, models } from "mongoose";

const ProductImageSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: "" },
    alt: { type: String, default: "" },
    colour: { type: String, default: "" },
    sortOrder: { type: Number, default: 0 },
  },
  { _id: false }
);

const ProductVariantSchema = new Schema(
  {
    sku: { type: String, required: true, trim: true, uppercase: true },
    colour: { type: String, required: true, trim: true },
    colourHex: { type: String, default: "#3B1642" },
    size: { type: String, required: true, trim: true },
    mrp: { type: Number, required: true, min: 0 },
    sellingPrice: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { _id: false }
);

const ProductSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    brand: { type: String, default: "Hani Life Style", trim: true },
    shortDescription: { type: String, default: "", trim: true },
    description: { type: String, default: "" },
    category: { type: Schema.Types.ObjectId, ref: "Category" },
    subCategory: { type: Schema.Types.ObjectId, ref: "Category" },
    categorySlug: { type: String, required: true, index: true },
    categoryName: { type: String, required: true },
    subCategorySlug: { type: String, default: "", index: true },
    subCategoryName: { type: String, default: "" },
    gender: {
      type: String,
      enum: ["MEN", "WOMEN", "KIDS", "UNISEX"],
      default: "UNISEX",
      index: true,
    },
    fabric: { type: String, default: "" },
    careInstructions: { type: String, default: "" },
    fit: { type: String, default: "" },
    occasion: { type: String, default: "" },
    sizeGuideType: {
      type: String,
      enum: ["MEN", "WOMEN", "KIDS", "SAREE", "INFANT"],
      default: "WOMEN",
    },
    collectionTags: { type: [String], default: [], index: true },
    images: { type: [ProductImageSchema], default: [] },
    variants: { type: [ProductVariantSchema], default: [] },
    // Denormalized fields for fast filtering and sorting
    minPrice: { type: Number, default: 0, index: true },
    maxPrice: { type: Number, default: 0 },
    minMrp: { type: Number, default: 0 },
    maxDiscountPercent: { type: Number, default: 0, index: true },
    totalStock: { type: Number, default: 0 },
    colours: { type: [String], default: [], index: true },
    sizes: { type: [String], default: [], index: true },
    // Honest stats calculated strictly from APPROVED verified reviews
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    soldCount: { type: Number, default: 0 },
    isSample: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true },
    seo: {
      title: { type: String, default: "" },
      description: { type: String, default: "" },
      keywords: { type: [String], default: [] },
    },
  },
  { timestamps: true }
);

ProductSchema.pre("save", function () {
  const activeVariants = (this.variants || []).filter((v) => v.isActive !== false);
  if (activeVariants.length > 0) {
    this.minPrice = Math.min(...activeVariants.map((v) => v.sellingPrice));
    this.maxPrice = Math.max(...activeVariants.map((v) => v.sellingPrice));
    this.minMrp = Math.min(...activeVariants.map((v) => v.mrp));
    this.maxDiscountPercent = Math.max(
      ...activeVariants.map((v) =>
        v.mrp > v.sellingPrice ? Math.round(((v.mrp - v.sellingPrice) / v.mrp) * 100) : 0
      )
    );
    this.totalStock = activeVariants.reduce((sum, v) => sum + (v.stock || 0), 0);
    this.colours = Array.from(new Set(activeVariants.map((v) => v.colour)));
    this.sizes = Array.from(new Set(activeVariants.map((v) => v.size)));
  } else {
    this.minPrice = 0;
    this.maxPrice = 0;
    this.minMrp = 0;
    this.maxDiscountPercent = 0;
    this.totalStock = 0;
    this.colours = [];
    this.sizes = [];
  }
});

ProductSchema.index({
  title: "text",
  shortDescription: "text",
  description: "text",
  fabric: "text",
  categoryName: "text",
  subCategoryName: "text",
  "variants.sku": "text",
});
ProductSchema.index({ isActive: 1, categorySlug: 1, minPrice: 1 });
ProductSchema.index({ isActive: 1, subCategorySlug: 1, minPrice: 1 });
ProductSchema.index({ isActive: 1, collectionTags: 1, createdAt: -1 });
ProductSchema.index({ isActive: 1, maxDiscountPercent: -1 });
ProductSchema.index({ "variants.sku": 1 }, { unique: true, sparse: true });

export const Product = models.Product || model("Product", ProductSchema);
export type ProductDoc = mongoose.InferSchemaType<typeof ProductSchema> & {
  _id: mongoose.Types.ObjectId;
};
