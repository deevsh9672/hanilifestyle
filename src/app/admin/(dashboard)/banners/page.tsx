"use client";

import { useEffect, useState } from "react";
import { Trash2, Upload } from "lucide-react";

interface BannerRow {
  _id: string;
  title: string;
  placement: string;
  ctaLink: string;
  isActive: boolean;
}

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<BannerRow[]>([]);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    title: "",
    subtitle: "",
    badge: "",
    ctaText: "Shop Now",
    ctaLink: "/shop",
    desktopImageUrl: "/images/hero-festive.jpg",
    placement: "HERO",
  });

  async function uploadBannerImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "banners");
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) {
      setForm((prev) => ({ ...prev, desktopImageUrl: data.url }));
    }
    setUploading(false);
    e.target.value = "";
  }

  async function load() {
    const res = await fetch("/api/admin/banners", { cache: "no-store" });
    if (res.ok) setBanners((await res.json()).banners ?? []);
  }
  useEffect(() => { load(); }, []);

  async function addBanner(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) { setForm({ ...form, title: "", subtitle: "", badge: "" }); load(); }
  }

  async function delBanner(id: string) {
    await fetch(`/api/admin/banners?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-semibold text-[#3B1642]">Hero & Promo Banners</h1>
      <form onSubmit={addBanner} className="grid grid-cols-1 gap-3 rounded-3xl border border-[#E6DCD0] bg-white p-6 shadow-editorial sm:grid-cols-2">
        <input required placeholder="Banner Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-xl border border-[#E6DCD0] px-3.5 py-2 text-sm" />
        <input placeholder="Badge (e.g. Festive Edit)" value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} className="rounded-xl border border-[#E6DCD0] px-3.5 py-2 text-sm" />
        <input placeholder="Subtitle" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className="rounded-xl border border-[#E6DCD0] px-3.5 py-2 text-sm sm:col-span-2" />
        <div className="flex items-center gap-2 sm:col-span-2">
          <input required placeholder="Image URL (or upload directly)" value={form.desktopImageUrl} onChange={(e) => setForm({ ...form, desktopImageUrl: e.target.value })} className="flex-1 rounded-xl border border-[#E6DCD0] px-3.5 py-2 text-sm" />
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#E8892B] px-4 py-2 text-xs font-semibold text-[#2A0E30]">
            <Upload className="h-4 w-4" />
            {uploading ? "Uploading..." : "Upload"}
            <input type="file" accept="image/*" onChange={uploadBannerImage} className="hidden" />
          </label>
        </div>
        <input placeholder="CTA Link" value={form.ctaLink} onChange={(e) => setForm({ ...form, ctaLink: e.target.value })} className="rounded-xl border border-[#E6DCD0] px-3.5 py-2 text-sm" />
        <button type="submit" className="w-fit rounded-full bg-[#3B1642] px-6 py-2.5 text-xs font-semibold text-white">Add Banner</button>
      </form>
      <div className="space-y-3">
        {banners.map((b) => (
          <div key={b._id} className="flex items-center justify-between rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-editorial">
            <div>
              <p className="font-semibold text-[#3B1642]">{b.title}</p>
              <p className="text-xs text-[#8A807A]">{b.placement} · {b.ctaLink}</p>
            </div>
            <button type="button" onClick={() => delBanner(b._id)} className="text-rose-600"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}
