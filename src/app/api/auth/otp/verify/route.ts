import { NextRequest, NextResponse } from "next/server";
import { connectDB, isMongoConfigured } from "@/lib/db";
import {
  getClientIp,
  hashToken,
  setAuthCookie,
  signSessionToken,
  timingSafeEqualHex,
} from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { normalizeIndianPhone } from "@/lib/format";
import { otpVerifySchema } from "@/lib/validation";
import { User } from "@/models/User";

export async function POST(req: NextRequest) {
  if (!isMongoConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const ip = getClientIp(req);
  const rl = await checkRateLimit(`otpverify:${ip}`, 15, 300);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many attempts. Please wait." }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = otpVerifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid OTP input" },
      { status: 400 }
    );
  }

  const phone = normalizeIndianPhone(parsed.data.phone);
  await connectDB();
  const user = await User.findOne({ phone });
  if (!user || !user.otp?.codeHash || !user.otp?.expiresAt) {
    return NextResponse.json({ error: "No active OTP found. Request a new code." }, { status: 400 });
  }
  if (user.isBlocked) {
    return NextResponse.json({ error: "Account restricted." }, { status: 403 });
  }
  if (user.otp.expiresAt.getTime() < Date.now()) {
    return NextResponse.json({ error: "OTP expired. Please request a new code." }, { status: 400 });
  }
  if ((user.otp.attempts || 0) >= 5) {
    return NextResponse.json({ error: "Too many wrong attempts. Request a new OTP." }, { status: 429 });
  }

  const candidateHash = hashToken(`${phone}:${parsed.data.code}`);
  if (!timingSafeEqualHex(user.otp.codeHash, candidateHash)) {
    user.otp.attempts = (user.otp.attempts || 0) + 1;
    await user.save();
    return NextResponse.json({ error: "Incorrect OTP code." }, { status: 401 });
  }

  if (parsed.data.name) user.name = parsed.data.name;
  user.isPhoneVerified = true;
  user.otp = undefined;
  user.lastLoginAt = new Date();
  await user.save();

  const token = await signSessionToken(
    {
      sub: String(user._id),
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
    "customer"
  );

  const res = NextResponse.json({
    ok: true,
    user: { id: String(user._id), name: user.name, email: user.email, phone: user.phone, role: user.role },
  });
  setAuthCookie(res, token, "customer");
  return res;
}
