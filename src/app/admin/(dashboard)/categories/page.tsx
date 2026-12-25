"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";

interface Cat {
  _id: string;
  name: string;
  slug: string;
  parentSlug?: string | null;
  gender: string;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Cat[]>([]);
  const [name, setName] = useState("");
  const [parentSlug, setParentSlug] = useState("");
  const [gender, setGender] = useState("WOMEN");

  async function load() {
    const res = await fetch("/api/admin/categories", { cache: "no-store" });
    if (res.ok) setCategories((await res.json()).categories ?? []);
  }
  useEffect(() => { load(); }, []);

  async function addCat(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, parentSlug: parentSlug || null, gender }),
    });
    if (res.ok) { setName(""); load(); }
  }

  async function delCat(id: string) {
    await fetch(`/api/admin/categories?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-semibold text-[#3B1642]">Categories</h1>
      <form onSubmit={addCat} className="flex flex-wrap gap-3 rounded-3xl border border-[#E6DCD0] bg-white p-5 shadow-editorial">
        <input required placeholder="Category name" value={name} onChange={(e) => setName(e.target.value)} className="rounded-xl border border-[#E6DCD0] px-3.5 py-2 text-sm" />
        <input placeholder="Parent slug (blank for top)" value={parentSlug} onChange={(e) => setParentSlug(e.target.value)} className="rounded-xl border border-[#E6DCD0] px-3.5 py-2 text-sm" />
        <select value={gender} onChange={(e) => setGender(e.target.value)} className="rounded-xl border border-[#E6DCD0] px-3.5 py-2 text-sm">
          <option value="MEN">Men</option><option value="WOMEN">Women</option><option value="KIDS">Kids</option><option value="UNISEX">Unisex</option>
        </select>
        <button type="submit" className="rounded-full bg-[#3B1642] px-5 py-2 text-xs font-semibold text-white">Add Category</button>
      </form>
      <div className="overflow-x-auto rounded-3xl border border-[#E6DCD0] bg-white shadow-editorial">
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b border-[#E6DCD0] text-xs uppercase text-[#8A807A]"><th className="px-5 py-3">Name</th><th className="px-4 py-3">Slug</th><th className="px-4 py-3">Parent</th><th className="px-4 py-3">Gender</th><th className="px-4 py-3 text-right">Action</th></tr></thead>
          <tbody className="divide-y divide-[#F2EADF]">
            {categories.map((c) => (
              <tr key={c._id}>
                <td className="px-5 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3 font-mono text-xs text-[#5F5754]">{c.slug}</td>
                <td className="px-4 py-3 text-xs">{c.parentSlug || "—"}</td>
                <td className="px-4 py-3 text-xs">{c.gender}</td>
                <td className="px-4 py-3 text-right"><button type="button" onClick={() => delCat(c._id)} className="text-rose-600"><Trash2 className="h-4 w-4" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
