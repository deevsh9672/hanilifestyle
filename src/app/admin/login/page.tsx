"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid admin credentials.");
      } else {
        router.push("/admin");
      }
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#3B1642] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#FBF7F0] p-8 shadow-editorial-lg">
        <div className="flex justify-center">
          <BrandLogo size="lg" />
        </div>
        <div className="mt-6 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3EDF5] px-3 py-1 text-xs font-semibold text-[#3B1642]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#E8892B]" />
            Admin & Staff Portal
          </span>
          <h1 className="mt-3 font-display text-2xl font-semibold text-[#3B1642]">
            Secure Sign In
          </h1>
          <p className="mt-1 text-xs text-[#5F5754]">
            Restricted access · Owner & authorized staff only
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="text-xs font-semibold text-[#5F5754]">Admin Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@hanilifestyle.com"
              className="mt-1 w-full rounded-xl border border-[#E6DCD0] bg-white px-4 py-2.5 text-sm focus:border-[#3B1642] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#5F5754]">Password</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E6DCD0] bg-white px-4 py-2.5 text-sm focus:border-[#3B1642] focus:outline-none"
            />
          </div>
          {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#3B1642] py-3 text-sm font-semibold text-[#FBF7F0] hover:bg-[#2A0E30] disabled:opacity-50"
          >
            {loading ? "Authenticating..." : "Sign In to Admin"}
          </button>
        </form>
      </div>
    </div>
  );
}
