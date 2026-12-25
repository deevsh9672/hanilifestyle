"use client";

import { useEffect, useState } from "react";

export default function AdminSettingsPage() {
  const [form, setForm] = useState({
    storeName: "Hani Life Style",
    tagline: "Family Wears | New Collection",
    phone: "+91 8824638410",
    whatsapp: "918824638410",
    email: "care@hanilifestyle.com",
    addressLine: "Hani Life Style, Main Market, Sanganer, Jaipur, Rajasthan 302029",
    city: "Jaipur",
    state: "Rajasthan",
    pincode: "302029",
    storeHours: "Open Daily: 10:30 AM – 9:30 PM",
    shippingCharge: 79,
    freeShippingThreshold: 1499,
    codEnabled: true,
    codCharge: 49,
    maxCodAmount: 10000,
    allowAllIndia: true,
    pincodesCsv: "302029,302020,302018",
    gstNumber: "",
    invoicePrefix: "HLS",
    lowStockThreshold: 5,
  });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (!d.settings) return;
        const s = d.settings;
        setForm({
          storeName: s.storeName || "",
          tagline: s.tagline || "",
          phone: s.phone || "",
          whatsapp: s.whatsapp || "",
          email: s.email || "",
          addressLine: (s.addressLines || []).join(", "),
          city: s.city || "Jaipur",
          state: s.state || "Rajasthan",
          pincode: s.pincode || "302029",
          storeHours: s.storeHours || "",
          shippingCharge: s.shippingCharge ?? 79,
          freeShippingThreshold: s.freeShippingThreshold ?? 1499,
          codEnabled: Boolean(s.codEnabled),
          codCharge: s.codCharge ?? 49,
          maxCodAmount: s.maxCodAmount ?? 10000,
          allowAllIndia: Boolean(s.allowAllIndia),
          pincodesCsv: (s.serviceablePincodes || []).join(","),
          gstNumber: s.gstNumber || "",
          invoicePrefix: s.invoicePrefix || "HLS",
          lowStockThreshold: s.lowStockThreshold ?? 5,
        });
      });
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        addressLines: form.addressLine.split(",").map((v) => v.trim()).filter(Boolean),
        serviceablePincodes: form.pincodesCsv.split(",").map((v) => v.trim()).filter(Boolean),
      }),
    });
    const d = await res.json();
    setMsg(res.ok ? "Settings saved successfully." : d.error || "Could not save settings.");
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-semibold text-[#3B1642]">Store Settings</h1>
      {msg && <p className="rounded-xl bg-emerald-50 px-4 py-2 text-xs font-medium text-emerald-800">{msg}</p>}
      <form onSubmit={save} className="grid grid-cols-1 gap-4 rounded-3xl border border-[#E6DCD0] bg-white p-6 shadow-editorial sm:grid-cols-2">
        <label className="text-xs font-semibold text-[#5F5754]">Store Name<input value={form.storeName} onChange={(e) => setForm({ ...form, storeName: e.target.value })} className="mt-1 w-full rounded-xl border border-[#E6DCD0] px-3 py-2 text-sm text-[#222]" /></label>
        <label className="text-xs font-semibold text-[#5F5754]">Tagline<input value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="mt-1 w-full rounded-xl border border-[#E6DCD0] px-3 py-2 text-sm text-[#222]" /></label>
        <label className="text-xs font-semibold text-[#5F5754]">Phone<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1 w-full rounded-xl border border-[#E6DCD0] px-3 py-2 text-sm text-[#222]" /></label>
        <label className="text-xs font-semibold text-[#5F5754]">WhatsApp (no +)<input value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} className="mt-1 w-full rounded-xl border border-[#E6DCD0] px-3 py-2 text-sm text-[#222]" /></label>
        <label className="text-xs font-semibold text-[#5F5754]">Support Email<input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1 w-full rounded-xl border border-[#E6DCD0] px-3 py-2 text-sm text-[#222]" /></label>
        <label className="text-xs font-semibold text-[#5F5754]">Store Hours<input value={form.storeHours} onChange={(e) => setForm({ ...form, storeHours: e.target.value })} className="mt-1 w-full rounded-xl border border-[#E6DCD0] px-3 py-2 text-sm text-[#222]" /></label>
        <label className="text-xs font-semibold text-[#5F5754] sm:col-span-2">Address<input value={form.addressLine} onChange={(e) => setForm({ ...form, addressLine: e.target.value })} className="mt-1 w-full rounded-xl border border-[#E6DCD0] px-3 py-2 text-sm text-[#222]" /></label>
        <label className="text-xs font-semibold text-[#5F5754]">Shipping Charge (₹)<input type="number" value={form.shippingCharge} onChange={(e) => setForm({ ...form, shippingCharge: Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-[#E6DCD0] px-3 py-2 text-sm text-[#222]" /></label>
        <label className="text-xs font-semibold text-[#5F5754]">Free Shipping Threshold (₹)<input type="number" value={form.freeShippingThreshold} onChange={(e) => setForm({ ...form, freeShippingThreshold: Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-[#E6DCD0] px-3 py-2 text-sm text-[#222]" /></label>
        <label className="text-xs font-semibold text-[#5F5754]">COD Charge (₹)<input type="number" value={form.codCharge} onChange={(e) => setForm({ ...form, codCharge: Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-[#E6DCD0] px-3 py-2 text-sm text-[#222]" /></label>
        <label className="text-xs font-semibold text-[#5F5754]">Max COD Amount (₹)<input type="number" value={form.maxCodAmount} onChange={(e) => setForm({ ...form, maxCodAmount: Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-[#E6DCD0] px-3 py-2 text-sm text-[#222]" /></label>
        <label className="flex items-center gap-2 text-sm font-medium text-[#3B1642]"><input type="checkbox" checked={form.codEnabled} onChange={(e) => setForm({ ...form, codEnabled: e.target.checked })} /> Enable Cash on Delivery (COD)</label>
        <label className="flex items-center gap-2 text-sm font-medium text-[#3B1642]"><input type="checkbox" checked={form.allowAllIndia} onChange={(e) => setForm({ ...form, allowAllIndia: e.target.checked })} /> Allow All-India Pincode Delivery</label>
        <label className="text-xs font-semibold text-[#5F5754] sm:col-span-2">Serviceable Pincodes (comma-separated)<input value={form.pincodesCsv} onChange={(e) => setForm({ ...form, pincodesCsv: e.target.value })} className="mt-1 w-full rounded-xl border border-[#E6DCD0] px-3 py-2 text-sm text-[#222]" /></label>
        <div className="sm:col-span-2">
          <button type="submit" className="rounded-full bg-[#3B1642] px-7 py-3 text-sm font-semibold text-white hover:bg-[#2A0E30]">
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}
