import { NextRequest, NextResponse } from "next/server";
import Papa from "papaparse";
import { connectDB } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { Product } from "@/models/Product";

interface CsvRow {
  title?: string;
  categorySlug?: string;
  categoryName?: string;
  subCategorySlug?: string;
  subCategoryName?: string;
  gender?: string;
  sku?: string;
  colour?: string;
  colourHex?: string;
  size?: string;
  mrp?: string;
  sellingPrice?: string;
  stock?: string;
  fabric?: string;
  imageUrl?: string;
  tags?: string;
}

export async function POST(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "CSV file is required." }, { status: 400 });
  }

  const text = await file.text();
  const parsed = Papa.parse<CsvRow>(text, { header: true, skipEmptyLines: true });
  if (parsed.errors.length && !parsed.data.length) {
    return NextResponse.json({ error: "Invalid CSV format." }, { status: 400 });
  }

  await connectDB();
  let created = 0;
  const errors: string[] = [];

  for (let i = 0; i < parsed.data.length; i++) {
    const r = parsed.data[i];
    if (!r.title || !r.sku || !r.mrp || !r.sellingPrice) {
      errors.push(`Row ${i + 2}: missing required title/sku/mrp/sellingPrice`);
      continue;
    }
    try {
      const slug = `${slugify(r.title)}-${slugify(r.sku)}`;
      await Product.create({
        title: r.title.trim(),
        slug,
        categorySlug: (r.categorySlug || "women").trim(),
        categoryName: (r.categoryName || "Women").trim(),
        subCategorySlug: (r.subCategorySlug || "").trim(),
        subCategoryName: (r.subCategoryName || "").trim(),
        gender: (["MEN", "WOMEN", "KIDS", "UNISEX"].includes((r.gender || "").toUpperCase())
          ? r.gender!.toUpperCase()
          : "WOMEN") as "MEN" | "WOMEN" | "KIDS" | "UNISEX",
        fabric: (r.fabric || "").trim(),
        collectionTags: (r.tags || "").split("|").map((t) => t.trim()).filter(Boolean),
        images: r.imageUrl ? [{ url: r.imageUrl.trim(), alt: r.title.trim() }] : [],
        variants: [
          {
            sku: r.sku.trim().toUpperCase(),
            colour: (r.colour || "Default").trim(),
            colourHex: (r.colourHex || "#3B1642").trim(),
            size: (r.size || "M").trim(),
            mrp: Number(r.mrp),
            sellingPrice: Number(r.sellingPrice),
            stock: Number(r.stock || 0),
          },
        ],
        isActive: true,
        isSample: false,
      });
      created += 1;
    } catch (err) {
      errors.push(`Row ${i + 2}: ${(err as Error).message}`);
    }
  }

  return NextResponse.json({ ok: true, created, errors });
}
