"use client";

import { useEffect, useState } from "react";
import { MapPin, Trash2, Plus } from "lucide-react";
import type { AddressDTO } from "@/types";
import { useStore } from "@/components/providers/StoreProvider";

export default function AddressesPage() {
  const { toast } = useStore();
  const [addresses, setAddresses] = useState<AddressDTO[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    label: "Home",
    fullName: "",
    phone: "",
    line1: "",
    line2: "",
    landmark: "",
    city: "Jaipur",
    state: "Rajasthan",
    pincode: "302029",
    isDefault: false,
  });

  async function load() {
    const res = await fetch("/api/auth/addresses", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setAddresses(data.addresses ?? []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/auth/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (res.ok) {
      setAddresses(data.addresses ?? []);
      setShowForm(false);
      toast("Address saved", "success");
    } else {
      toast(data.error || "Could not save address", "error");
    }
  }

  async function handleDelete(id?: string) {
    if (!id) return;
    const res = await fetch(`/api/auth/addresses?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      const data = await res.json();
      setAddresses(data.addresses ?? []);
      toast("Address removed", "info");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-[#3B1642]">Saved Addresses</h1>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#3B1642] px-4 py-2 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          Add Address
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="grid grid-cols-1 gap-4 rounded-3xl border border-[#E6DCD0] bg-white p-6 shadow-editorial sm:grid-cols-2">
          <input required placeholder="Label (Home / Office)" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} className="rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm" />
          <input required placeholder="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm" />
          <input required maxLength={10} placeholder="10-digit Mobile" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "") })} className="rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm" />
          <input required maxLength={6} placeholder="6-digit Pincode" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, "") })} className="rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm" />
          <input required placeholder="House / Street Address" value={form.line1} onChange={(e) => setForm({ ...form, line1: e.target.value })} className="rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm sm:col-span-2" />
          <input placeholder="City" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm" />
          <input placeholder="State" required value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-3.5 py-2.5 text-sm" />
          <div className="sm:col-span-2">
            <button type="submit" className="rounded-full bg-[#E8892B] px-6 py-2.5 text-sm font-semibold text-[#2A0E30]">
              Save Address
            </button>
          </div>
        </form>
      )}

      {addresses.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D9CCBC] bg-white p-10 text-center text-sm text-[#5F5754]">
          <MapPin className="mx-auto mb-2 h-8 w-8 text-[#8A807A]" />
          No saved addresses yet. Add one for faster checkout.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {addresses.map((addr) => (
            <div key={addr._id} className="rounded-2xl border border-[#E6DCD0] bg-white p-5 shadow-editorial">
              <div className="flex items-start justify-between">
                <span className="rounded-full bg-[#F3EDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#3B1642]">
                  {addr.label} {addr.isDefault ? "· Default" : ""}
                </span>
                <button type="button" onClick={() => handleDelete(addr._id)} className="text-[#8A807A] hover:text-rose-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 font-semibold text-[#222222]">{addr.fullName}</p>
              <p className="text-xs text-[#5F5754]">
                {addr.line1} {addr.line2 && `, ${addr.line2}`}
              </p>
              <p className="text-xs text-[#5F5754]">
                {addr.city}, {addr.state} — {addr.pincode}
              </p>
              <p className="mt-1 text-xs font-medium text-[#3B1642]">Phone: {addr.phone}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
