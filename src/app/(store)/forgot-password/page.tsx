"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function ForgotForm() {
  const sp = useSearchParams();
  const token = sp.get("token");
  const emailParam = sp.get("email") || "";
  const [email, setEmail] = useState(emailParam);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRequest(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (res.ok) setMessage(data.message);
    else setError(data.error || "Could not process request.");
    setLoading(false);
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, token, password }),
    });
    const data = await res.json();
    if (res.ok) setMessage(data.message);
    else setError(data.error || "Could not reset password.");
    setLoading(false);
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-3xl border border-[#E6DCD0] bg-white p-8 shadow-editorial">
        <h1 className="font-display text-3xl font-semibold text-[#3B1642]">
          {token ? "Set New Password" : "Forgot Password"}
        </h1>
        <form onSubmit={token ? handleReset : handleRequest} className="mt-6 space-y-4">
          <div>
            <label className="text-xs font-semibold text-[#5F5754]">Email Address</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-4 py-2.5 text-sm focus:border-[#3B1642] focus:outline-none"
            />
          </div>
          {token && (
            <div>
              <label className="text-xs font-semibold text-[#5F5754]">New Password</label>
              <input
                required
                minLength={8}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-4 py-2.5 text-sm focus:border-[#3B1642] focus:outline-none"
              />
            </div>
          )}
          {message && <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-700">{message}</p>}
          {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#3B1642] py-3 text-sm font-semibold text-white hover:bg-[#2A0E30]"
          >
            {loading ? "Please wait..." : token ? "Update Password" : "Send Reset Link"}
          </button>
        </form>
        <p className="mt-5 text-center text-xs text-[#5F5754]">
          <Link href="/login" className="font-semibold text-[#3B1642] hover:underline">
            ← Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-md p-12"><div className="skeleton-shimmer h-64 rounded-3xl" /></div>}>
      <ForgotForm />
    </Suspense>
  );
}
