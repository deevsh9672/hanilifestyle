"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useStore } from "@/components/providers/StoreProvider";

function SignupForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const nextUrl = sp.get("next") || "/account";
  const { refreshAuth, toast } = useStore();

  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create account.");
      } else {
        await refreshAuth();
        toast("Account created! Welcome to Hani Life Style.", "success");
        router.push(nextUrl);
      }
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <div className="rounded-3xl border border-[#E6DCD0] bg-white p-7 shadow-editorial sm:p-9">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8892B]">
          Join Us
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-[#3B1642]">
          Create Account
        </h1>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="text-xs font-semibold text-[#5F5754]">Full Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-4 py-2.5 text-sm focus:border-[#3B1642] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#5F5754]">Email Address</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-4 py-2.5 text-sm focus:border-[#3B1642] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#5F5754]">Mobile Number</label>
            <input
              maxLength={10}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "") })}
              placeholder="10-digit Indian mobile"
              className="mt-1 w-full rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-4 py-2.5 text-sm focus:border-[#3B1642] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#5F5754]">Password (min 8 chars) *</label>
            <input
              required
              minLength={8}
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-4 py-2.5 text-sm focus:border-[#3B1642] focus:outline-none"
            />
          </div>
          {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#3B1642] py-3 text-sm font-semibold text-[#FBF7F0] hover:bg-[#2A0E30] disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>
        <p className="mt-6 text-center text-xs text-[#5F5754]">
          Already registered?{" "}
          <Link href="/login" className="font-semibold text-[#3B1642] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-md p-12"><div className="skeleton-shimmer h-96 rounded-3xl" /></div>}>
      <SignupForm />
    </Suspense>
  );
}
