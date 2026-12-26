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
  const [smtpStatus, setSmtpStatus] = useState<{ configured: boolean; host?: string; verify?: { ok: boolean; error?: string } } | null>(null);
  const [testEmail, setTestEmail] = useState("");
  const [testResult, setTestResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [testingEmail, setTestingEmail] = useState(false);

  useEffect(() => {
    fetch("/api/admin/email-test", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d) setSmtpStatus(d); })
      .catch(() => null);
  }, []);

  async function sendTestEmail(e: React.FormEvent) {
    e.preventDefault();
    setTestingEmail(true);
    setTestResult(null);
    const res = await fetch("/api/admin/email-test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to: testEmail }),
    });
    const d = await res.json();
    setTestResult({
      ok: res.ok && d.ok,
      text: res.ok && d.ok ? `Test email delivered to ${testEmail}!` : d.error || "Failed to send email.",
    });
    setTestingEmail(false);
  }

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

      {/* Email / SMTP Diagnostics */}
      <div className="rounded-3xl border border-[#E6DCD0] bg-white p-6 shadow-editorial">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-semibold text-[#3B1642]">
            Order Notification Email (SMTP)
          </h2>
          {smtpStatus && (
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                smtpStatus.configured && smtpStatus.verify?.ok
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-800"
              }`}
            >
              {smtpStatus.configured && smtpStatus.verify?.ok
                ? `Connected (${smtpStatus.host})`
                : smtpStatus.configured
                ? "Configured — Verify Failed"
                : "Not Configured (Add SMTP_USER & SMTP_PASS)"}
            </span>
          )}
        </div>
        <p className="mt-2 text-xs text-[#5F5754]">
          Sends itemized HTML emails to customers & store owner on order placement, confirmation, packing, shipping, out for delivery, delivery, cancellation, and refund.
        </p>
        <form onSubmit={sendTestEmail} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            required
            type="email"
            placeholder="recipient@example.com"
            value={testEmail}
            onChange={(e) => setTestEmail(e.target.value)}
            className="flex-1 rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm focus:border-[#3B1642] focus:outline-none"
          />
          <button
            type="submit"
            disabled={testingEmail}
            className="rounded-full bg-[#E8892B] px-5 py-2.5 text-xs font-semibold text-[#2A0E30] disabled:opacity-50"
          >
            {testingEmail ? "Sending..." : "Send Test Email"}
          </button>
        </form>
        {testResult && (
          <p className={`mt-2 text-xs font-medium ${testResult.ok ? "text-emerald-700" : "text-rose-700"}`}>
            {testResult.text}
          </p>
        )}
      </div>
    </div>
  );
}
