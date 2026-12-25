"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, Smartphone, Lock, ArrowRight } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

function LoginForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const nextUrl = sp.get("next") || "/account";
  const { refreshAuth, refreshCartCount, refreshWishlist, toast } = useStore();

  const [mode, setMode] = useState<"PASSWORD" | "OTP">("PASSWORD");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [devOtp, setDevOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
      } else {
        await Promise.all([refreshAuth(), refreshCartCount(), refreshWishlist()]);
        toast("Welcome back!", "success");
        router.push(nextUrl);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSendOtp() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not send OTP.");
      } else {
        setOtpSent(true);
        if (data.devOtp) setDevOtp(data.devOtp);
        toast("OTP sent to your mobile", "success");
      }
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code: otpCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid OTP.");
      } else {
        await Promise.all([refreshAuth(), refreshCartCount(), refreshWishlist()]);
        toast("Signed in with OTP!", "success");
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
          Customer Account
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-[#3B1642]">
          Welcome Back
        </h1>

        <div className="mt-6 grid grid-cols-2 gap-1.5 rounded-full bg-[#F2EADF] p-1">
          <button
            type="button"
            onClick={() => { setMode("PASSWORD"); setError(""); }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition ${
              mode === "PASSWORD" ? "bg-[#3B1642] text-white" : "text-[#5F5754]"
            }`}
          >
            <Mail className="h-3.5 w-3.5" />
            Email / Password
          </button>
          <button
            type="button"
            onClick={() => { setMode("OTP"); setError(""); }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition ${
              mode === "OTP" ? "bg-[#3B1642] text-white" : "text-[#5F5754]"
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            Mobile OTP
          </button>
        </div>

        {mode === "PASSWORD" ? (
          <form onSubmit={handlePasswordLogin} className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-semibold text-[#5F5754]">Email or Mobile</label>
              <input
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com or 9876543210"
                className="mt-1 w-full rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-4 py-2.5 text-sm focus:border-[#3B1642] focus:outline-none"
              />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[#5F5754]">Password</label>
                <Link href="/forgot-password" className="text-xs font-medium text-[#3B1642] hover:underline">
                  Forgot password?
                </Link>
              </div>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1 w-full rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-4 py-2.5 text-sm focus:border-[#3B1642] focus:outline-none"
              />
            </div>
            {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#3B1642] py-3 text-sm font-semibold text-[#FBF7F0] hover:bg-[#2A0E30] disabled:opacity-50"
            >
              <Lock className="h-4 w-4" />
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-semibold text-[#5F5754]">Mobile Number</label>
              <div className="mt-1 flex gap-2">
                <input
                  required
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  placeholder="10-digit Indian mobile"
                  className="flex-1 rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-4 py-2.5 text-sm focus:border-[#3B1642] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={loading || phone.length !== 10}
                  onClick={handleSendOtp}
                  className="rounded-xl bg-[#E8892B] px-4 text-xs font-semibold text-[#2A0E30] disabled:opacity-40"
                >
                  {otpSent ? "Resend" : "Send OTP"}
                </button>
              </div>
            </div>

            {otpSent && (
              <div>
                <label className="text-xs font-semibold text-[#5F5754]">Enter 6-Digit OTP</label>
                <input
                  required
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                  className="mt-1 w-full rounded-xl border border-[#E6DCD0] bg-[#FBF7F0] px-4 py-2.5 text-center font-mono text-lg tracking-widest focus:border-[#3B1642] focus:outline-none"
                />
                {devOtp && (
                  <p className="mt-1.5 text-[11px] text-[#C96E16]">
                    Dev mode OTP: <strong>{devOtp}</strong>
                  </p>
                )}
              </div>
            )}

            {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>}

            {otpSent && (
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#3B1642] py-3 text-sm font-semibold text-[#FBF7F0] hover:bg-[#2A0E30]"
              >
                {loading ? "Verifying..." : "Verify & Sign In"}
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </form>
        )}

        <p className="mt-6 text-center text-xs text-[#5F5754]">
          New to Hani Life Style?{" "}
          <Link href="/signup" className="font-semibold text-[#3B1642] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-md p-12"><div className="skeleton-shimmer h-80 rounded-3xl" /></div>}>
      <LoginForm />
    </Suspense>
  );
}
