import "dotenv/config";
import mongoose from "mongoose";
import { CATEGORY_TREE } from "../src/lib/constants";
import {
  DEFAULT_STORE_SETTINGS,
  SAMPLE_BANNERS,
  SAMPLE_PRODUCTS,
} from "../src/lib/sample-data";
import { Category } from "../src/models/Category";
import { Product } from "../src/models/Product";
import { Banner } from "../src/models/Banner";
import { Coupon } from "../src/models/Coupon";
import { Settings } from "../src/models/Settings";

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("ERROR: MONGODB_URI is not set in environment.");
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB Atlas.");

  // 1. Settings singleton
  await Settings.findOneAndUpdate(
    { key: "STORE_SETTINGS" },
    { $setOnInsert: DEFAULT_STORE_SETTINGS },
    { upsert: true, new: true }
  );
  console.log("✓ Settings ready");

  // 2. Categories hierarchy
  const slugToId = new Map<string, mongoose.Types.ObjectId>();
  let sortIdx = 0;
  for (const parent of CATEGORY_TREE) {
    const parentDoc = await Category.findOneAndUpdate(
      { slug: parent.slug },
      {
        $set: {
          name: parent.name,
          gender: parent.gender,
          description: parent.description,
          image: { url: parent.image, publicId: "" },
          parent: null,
          parentSlug: null,
          sortOrder: sortIdx++,
          isActive: true,
        },
      },
      { upsert: true, new: true }
    );
    slugToId.set(parent.slug, parentDoc._id);

    let subIdx = 0;
    for (const sub of parent.subCategories) {
      const subDoc = await Category.findOneAndUpdate(
        { slug: sub.slug },
        {
          $set: {
            name: sub.name,
            gender: parent.gender,
            parent: parentDoc._id,
            parentSlug: parent.slug,
            sortOrder: subIdx++,
            isActive: true,
          },
        },
        { upsert: true, new: true }
      );
      slugToId.set(sub.slug, subDoc._id);
    }
  }
  console.log(`✓ Categories ready (${slugToId.size} total)`);

  // 3. Banners
  const existingBanners = await Banner.countDocuments();
  if (existingBanners === 0) {
    await Banner.insertMany(
      SAMPLE_BANNERS.map(({ _id: _, ...rest }) => rest)
    );
    console.log("✓ Sample hero banners inserted");
  }

  // 4. Sample Products (clearly flagged isSample: true, ZERO invented reviews)
  let updatedImages = 0;
  let inserted = 0;
  for (const sample of SAMPLE_PRODUCTS) {
    const exists = await Product.findOne({ slug: sample.slug });
    if (exists) {
      if (exists.isSample) {
        exists.images = sample.images;
        await exists.save();
        updatedImages += 1;
      }
      continue;
    }
    await Product.create({
      title: sample.title,
      slug: sample.slug,
      brand: sample.brand,
      shortDescription: sample.shortDescription,
      description: sample.description,
      category: slugToId.get(sample.categorySlug),
      subCategory: slugToId.get(sample.subCategorySlug),
      categorySlug: sample.categorySlug,
      categoryName: sample.categoryName,
      subCategorySlug: sample.subCategorySlug,
      subCategoryName: sample.subCategoryName,
      gender: sample.gender,
      fabric: sample.fabric,
      careInstructions: sample.careInstructions,
      fit: sample.fit,
      occasion: sample.occasion,
      sizeGuideType: sample.sizeGuideType,
      collectionTags: sample.collectionTags,
      images: sample.images,
      variants: sample.variants,
      ratingAvg: 0,
      ratingCount: 0,
      soldCount: 0,
      isSample: true,
      isFeatured: sample.isFeatured,
      isActive: true,
    });
    inserted += 1;
  }
  console.log(`✓ Sample products ready (${inserted} inserted, ${updatedImages} photos refreshed; no invented reviews)`);

  // 5. Sample Coupons
  await Coupon.findOneAndUpdate(
    { code: "HANI10" },
    {
      $setOnInsert: {
        code: "HANI10",
        description: "Sample offer: 10% off orders above ₹1,999 (up to ₹500)",
        type: "PERCENT",
        value: 10,
        minOrderValue: 1999,
        maxDiscount: 500,
        usageLimit: 0,
        perUserLimit: 3,
        isActive: true,
      },
    },
    { upsert: true }
  );
  await Coupon.findOneAndUpdate(
    { code: "JAIPUR200" },
    {
      $setOnInsert: {
        code: "JAIPUR200",
        description: "Sample offer: Flat ₹200 off orders above ₹1,499",
        type: "FLAT",
        value: 200,
        minOrderValue: 1499,
        maxDiscount: 200,
        usageLimit: 0,
        perUserLimit: 2,
        isActive: true,
      },
    },
    { upsert: true }
  );
  console.log("✓ Sample coupons ready (HANI10, JAIPUR200)");

  await mongoose.disconnect();
  console.log("Seed completed successfully.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
