import { NextResponse } from "next/server";
import { CATEGORY_TREE } from "@/lib/constants";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { Category } from "@/models/Category";

export async function GET() {
  if (isMongoConfigured()) {
    try {
      await connectDB();
      const docs = await Category.find({ isActive: true }).sort({ sortOrder: 1 }).lean();
      if (docs.length > 0) {
        return NextResponse.json({ categories: docs });
      }
    } catch {
      // fall back
    }
  }
  return NextResponse.json({ categories: CATEGORY_TREE, usingDefault: true });
}
