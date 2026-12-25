"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Upload, FileSpreadsheet, X } from "lucide-react";
import { formatINR } from "@/lib/format";
import { CATEGORY_TREE } from "@/lib/constants";

interface VariantRow {
  sku: string;
  colour: string;
  colourHex: string;
  size: string;
  mrp: number;
  sellingPrice: number;
  stock: number;
}

interface AdminProduct {
  _id: string;
  title: string;
  categoryName: string;
  subCategoryName: string;
  minPrice: number;
  totalStock: number;
  isSample: boolean;
  isActive: boolean;
  variants: VariantRow[];
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState("");
  const [csvStatus, setCsvStatus] = useState("");

  const [form, setForm] = useState({
    title: "",
    shortDescription: "",
    description: "",
    categorySlug: "women",
    subCategorySlug: "women-kurtis",
    gender: "WOMEN" as "MEN" | "WOMEN" | "KIDS" | "UNISEX",
    fabric: "",
    careInstructions: "",
    sizeGuideType: "WOMEN" as "MEN" | "WOMEN" | "KIDS" | "SAREE" | "INFANT",
    tags: "new-arrival",
    imageUrl: "",
  });
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  const [variants, setVariants] = useState<VariantRow[]>([
    { sku: "", colour: "Deep Plum", colourHex: "#3B1642", size: "M", mrp: 1999, sellingPrice: 1499, stock: 10 },
  ]);

  async function load() {
    const res = await fetch("/api/admin/products", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setProducts(data.products ?? []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setUploading(true);
    setMsg("");
    let uploadedCount = 0;
    for (const file of files) {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "products");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setImageUrls((prev) => [...prev, data.url]);
        uploadedCount += 1;
      } else {
        setMsg(data.error || "Image upload failed.");
      }
    }
    if (uploadedCount > 0) {
      setMsg(`Uploaded ${uploadedCount} image${uploadedCount > 1 ? "s" : ""} directly to MongoDB.`);
    }
    setUploading(false);
    e.target.value = "";
  }

  function addImageUrl() {
    const trimmed = form.imageUrl.trim();
    if (!trimmed) return;
    setImageUrls((prev) => [...prev, trimmed]);
    setForm((prev) => ({ ...prev, imageUrl: "" }));
  }

  function removeImage(idx: number) {
    setImageUrls((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const parent = CATEGORY_TREE.find((c) => c.slug === form.categorySlug);
    const sub = parent?.subCategories.find((s) => s.slug === form.subCategorySlug);
    const allImages = [
      ...imageUrls,
      ...(form.imageUrl.trim() ? [form.imageUrl.trim()] : []),
    ];

    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.title,
        shortDescription: form.shortDescription,
        description: form.description,
        categorySlug: form.categorySlug,
        categoryName: parent?.name || "Women",
        subCategorySlug: form.subCategorySlug,
        subCategoryName: sub?.name || "",
        gender: form.gender,
        fabric: form.fabric,
        careInstructions: form.careInstructions,
        sizeGuideType: form.sizeGuideType,
        collectionTags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
        images: allImages.map((url) => ({ url, alt: form.title })),
        variants,
        isSample: false,
        isActive: true,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setShowForm(false);
      setImageUrls([]);
      setForm((prev) => ({ ...prev, title: "", shortDescription: "", description: "", fabric: "", imageUrl: "" }));
      setMsg("Product created successfully.");
      load();
    } else {
      setMsg(data.error || "Could not create product.");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this product permanently?")) return;
    await fetch(`/api/admin/products?id=${id}`, { method: "DELETE" });
    load();
  }

  async function handleBulkCsv(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/products/bulk-csv", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok) {
      setCsvStatus(`Imported ${data.created} products. ${data.errors?.length || 0} errors.`);
      load();
    } else {
      setCsvStatus(data.error || "CSV import failed");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold text-[#3B1642]">Products</h1>
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#3B1642]/30 bg-white px-4 py-2 text-xs font-semibold text-[#3B1642]">
            <FileSpreadsheet className="h-4 w-4" />
            Bulk CSV Upload
            <input type="file" accept=".csv" onChange={handleBulkCsv} className="hidden" />
          </label>
          <button
            type="button"
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#3B1642] px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        </div>
      </div>

      {msg && <p className="rounded-xl bg-[#FDF1E3] px-4 py-2 text-xs font-medium text-[#3B1642]">{msg}</p>}
      {csvStatus && <p className="rounded-xl bg-emerald-50 px-4 py-2 text-xs font-medium text-emerald-800">{csvStatus}</p>}

      {showForm && (
        <form onSubmit={handleCreate} className="space-y-4 rounded-3xl border border-[#E6DCD0] bg-white p-6 shadow-editorial">
          <h2 className="font-display text-xl font-semibold text-[#3B1642]">New Product</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input required placeholder="Product Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm sm:col-span-2" />
            <input placeholder="Short Description" value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} className="rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm sm:col-span-2" />
            <select value={form.categorySlug} onChange={(e) => setForm({ ...form, categorySlug: e.target.value })} className="rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm">
              {CATEGORY_TREE.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
            <input placeholder="Sub-category slug (e.g. women-kurtis)" value={form.subCategorySlug} onChange={(e) => setForm({ ...form, subCategorySlug: e.target.value })} className="rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm" />
            <input placeholder="Fabric" value={form.fabric} onChange={(e) => setForm({ ...form, fabric: e.target.value })} className="rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm" />
            <input placeholder="Tags (comma-separated: new-arrival,festive)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className="rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm" />
            <div className="space-y-3 sm:col-span-2">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  placeholder="Paste image URL (or upload below — saved directly in MongoDB)"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  className="min-w-52 flex-1 rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm"
                />
                <button
                  type="button"
                  onClick={addImageUrl}
                  className="rounded-xl border border-[#3B1642]/30 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#3B1642]"
                >
                  Add URL
                </button>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#E8892B] px-4 py-2.5 text-xs font-semibold text-[#2A0E30]">
                  <Upload className="h-4 w-4" />
                  {uploading ? "Uploading..." : "Upload Photos"}
                  <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
              {imageUrls.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {imageUrls.map((url, idx) => (
                    <div key={`${url}-${idx}`} className="relative h-20 w-16 overflow-hidden rounded-xl border border-[#E6DCD0]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt={`Product preview ${idx + 1}`} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute top-1 right-1 rounded-full bg-black/70 p-0.5 text-white"
                        aria-label="Remove image"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Variants */}
          <div className="border-t border-[#E6DCD0] pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#3B1642]">Variants (SKU, Price, Stock)</h3>
              <button
                type="button"
                onClick={() => setVariants([...variants, { sku: "", colour: "Deep Plum", colourHex: "#3B1642", size: "L", mrp: 1999, sellingPrice: 1499, stock: 10 }])}
                className="text-xs font-semibold text-[#3B1642] underline"
              >
                + Add Variant
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {variants.map((v, i) => (
                <div key={i} className="grid grid-cols-2 gap-2 sm:grid-cols-6">
                  <input required placeholder="SKU" value={v.sku} onChange={(e) => { const next = [...variants]; next[i].sku = e.target.value.toUpperCase(); setVariants(next); }} className="rounded-lg border border-[#E6DCD0] px-2.5 py-2 text-xs" />
                  <input required placeholder="Colour" value={v.colour} onChange={(e) => { const next = [...variants]; next[i].colour = e.target.value; setVariants(next); }} className="rounded-lg border border-[#E6DCD0] px-2.5 py-2 text-xs" />
                  <input required placeholder="Size" value={v.size} onChange={(e) => { const next = [...variants]; next[i].size = e.target.value; setVariants(next); }} className="rounded-lg border border-[#E6DCD0] px-2.5 py-2 text-xs" />
                  <input required type="number" placeholder="MRP" value={v.mrp} onChange={(e) => { const next = [...variants]; next[i].mrp = Number(e.target.value); setVariants(next); }} className="rounded-lg border border-[#E6DCD0] px-2.5 py-2 text-xs" />
                  <input required type="number" placeholder="Price" value={v.sellingPrice} onChange={(e) => { const next = [...variants]; next[i].sellingPrice = Number(e.target.value); setVariants(next); }} className="rounded-lg border border-[#E6DCD0] px-2.5 py-2 text-xs" />
                  <input required type="number" placeholder="Stock" value={v.stock} onChange={(e) => { const next = [...variants]; next[i].stock = Number(e.target.value); setVariants(next); }} className="rounded-lg border border-[#E6DCD0] px-2.5 py-2 text-xs" />
                </div>
              ))}
            </div>
          </div>

          <button type="submit" className="rounded-full bg-[#3B1642] px-6 py-2.5 text-sm font-semibold text-white">
            Save Product
          </button>
        </form>
      )}

      <div className="overflow-x-auto rounded-3xl border border-[#E6DCD0] bg-white shadow-editorial">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#E6DCD0] text-xs uppercase text-[#8A807A]">
              <th className="px-5 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Variants</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2EADF]">
            {products.map((p) => (
              <tr key={p._id}>
                <td className="px-5 py-3 font-medium text-[#222222]">
                  {p.title}
                  {p.isSample && <span className="ml-2 rounded-full bg-[#F3EDF5] px-2 py-0.5 text-[10px] font-semibold text-[#3B1642]">Sample</span>}
                </td>
                <td className="px-4 py-3 text-xs text-[#5F5754]">{p.categoryName} / {p.subCategoryName}</td>
                <td className="px-4 py-3 font-semibold text-[#3B1642]">{formatINR(p.minPrice)}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.totalStock <= 5 ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>
                    {p.totalStock}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-[#5F5754]">{p.variants?.length || 0} SKUs</td>
                <td className="px-4 py-3 text-right">
                  <button type="button" onClick={() => handleDelete(p._id)} className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
