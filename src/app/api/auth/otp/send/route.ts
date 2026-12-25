import { NextRequest, NextResponse } from "next/server";
import { connectDB, isMongoConfigured } from "@/lib/db";
import {
  generateNumericOtp,
  getClientIp,
  hashToken,
} from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { normalizeIndianPhone } from "@/lib/format";
import { sendOtpSms } from "@/lib/sms";
import { otpSendSchema } from "@/lib/validation";
import { User } from "@/models/User";

export async function POST(req: NextRequest) {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "Database is not connected yet. Configure MONGODB_URI in .env for OTP login." },
      { status: 503 }
    );
  }

  const ip = getClientIp(req);
  const body = await req.json().catch(() => null);
  const parsed = otpSendSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid mobile number" },
      { status: 400 }
    );
  }

  const phone = normalizeIndianPhone(parsed.data.phone);
  const rl = await checkRateLimit(`otp:${ip}:${phone}`, 5, 600);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many OTP requests. Please wait ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  await connectDB();
  const code = generateNumericOtp();
  const codeHash = hashToken(`${phone}:${code}`);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  let user = await User.findOne({ phone });
  if (!user) {
    user = new User({ name: "Valued Customer", phone, role: "CUSTOMER" });
  }
  if (user.isBlocked) {
    return NextResponse.json({ error: "Account restricted." }, { status: 403 });
  }

  user.otp = { codeHash, purpose: "LOGIN", expiresAt, attempts: 0 };
  await user.save();

  const sms = await sendOtpSms(phone, code);
  return NextResponse.json({
    ok: true,
    message: "OTP sent to your mobile number.",
    ...(sms.devOtp ? { devOtp: sms.devOtp } : {}),
  });
}
