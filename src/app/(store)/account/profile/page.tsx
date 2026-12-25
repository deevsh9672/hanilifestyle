"use client";

import { useState } from "react";
import { useStore } from "@/components/providers/StoreProvider";

export default function ProfilePage() {
  const { user, refreshAuth, toast } = useStore();
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState((user?.phone || "").replace(/^\+91/, ""));
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone }),
    });
    if (res.ok) {
      await refreshAuth();
      toast("Profile updated", "success");
    } else {
      const data = await res.json();
      toast(data.error || "Could not update profile", "error");
    }
    setSaving(false);
  }

  return (
    <div className="rounded-3xl border border-[#E6DCD0] bg-white p-6 shadow-editorial sm:p-8">
      <h1 className="font-display text-2xl font-semibold text-[#3B1642]">Profile Settings</h1>
      <form onSubmit={handleSave} className="mt-6 max-w-md space-y-4">
        <div>
          <label className="text-xs font-semibold text-[#5F5754]">Full Name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-4 py-2.5 text-sm focus:border-[#3B1642] focus:outline-none"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-[#5F5754]">Email Address</label>
          <input
            disabled
            value={user?.email || "Not provided"}
            className="mt-1 w-full rounded-xl border border-[#E6DCD0] bg-[#F2EADF] px-4 py-2.5 text-sm text-[#5F5754]"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-[#5F5754]">Mobile Number</label>
          <input
            maxLength={10}
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
            className="mt-1 w-full rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-4 py-2.5 text-sm focus:border-[#3B1642] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-[#3B1642] px-6 py-2.5 text-sm font-semibold text-[#FBF7F0] hover:bg-[#2A0E30]"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
