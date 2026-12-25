import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { hashPassword, hashToken, timingSafeEqualHex } from "@/lib/auth";
import { User } from "@/models/User";

const schema = z.object({
  email: z.string().trim().email(),
  token: z.string().trim().min(10),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid reset request" },
      { status: 400 }
    );
  }

  await connectDB();
  const user = await User.findOne({ email: parsed.data.email.toLowerCase() });
  if (!user?.passwordReset?.tokenHash || !user.passwordReset.expiresAt) {
    return NextResponse.json({ error: "Invalid or expired reset link." }, { status: 400 });
  }
  if (user.passwordReset.expiresAt.getTime() < Date.now()) {
    return NextResponse.json({ error: "Reset link has expired." }, { status: 400 });
  }
  if (!timingSafeEqualHex(user.passwordReset.tokenHash, hashToken(parsed.data.token))) {
    return NextResponse.json({ error: "Invalid reset token." }, { status: 400 });
  }

  user.passwordHash = await hashPassword(parsed.data.password);
  user.passwordReset = undefined;
  await user.save();

  return NextResponse.json({ ok: true, message: "Password updated successfully. You can now sign in." });
}
