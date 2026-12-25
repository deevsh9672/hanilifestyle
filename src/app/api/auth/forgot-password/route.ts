import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { getClientIp, hashToken } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { sendEmail } from "@/lib/email";
import { User } from "@/models/User";

const schema = z.object({ email: z.string().trim().email() });

export async function POST(req: NextRequest) {
  if (!isMongoConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }
  const ip = getClientIp(req);
  const rl = await checkRateLimit(`forgot:${ip}`, 5, 600);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests. Try again later." }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
  }

  await connectDB();
  const user = await User.findOne({ email: parsed.data.email.toLowerCase() });
  if (user) {
    const rawToken = crypto.randomBytes(24).toString("hex");
    user.passwordReset = {
      tokenHash: hashToken(rawToken),
      expiresAt: new Date(Date.now() + 30 * 60 * 1000),
    };
    await user.save();

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://hanilifestyle.vercel.app";
    const link = `${appUrl}/forgot-password?token=${rawToken}&email=${encodeURIComponent(user.email)}`;
    await sendEmail({
      to: user.email,
      subject: "Reset your password — Hani Life Style",
      html: `<p>Hello ${user.name},</p><p>Click below to reset your password (valid for 30 minutes):</p><p><a href="${link}">${link}</a></p>`,
    });
  }

  // Always return generic success to avoid email enumeration
  return NextResponse.json({
    ok: true,
    message: "If an account exists with this email, a password reset link has been sent.",
  });
}
