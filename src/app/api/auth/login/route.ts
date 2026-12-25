import { NextRequest, NextResponse } from "next/server";
import { connectDB, isMongoConfigured } from "@/lib/db";
import {
  getClientIp,
  setAuthCookie,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { normalizeIndianPhone } from "@/lib/format";
import { loginSchema } from "@/lib/validation";
import { User } from "@/models/User";

export async function POST(req: NextRequest) {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "Database is not connected yet. Configure MONGODB_URI in .env to sign in." },
      { status: 503 }
    );
  }

  const ip = getClientIp(req);
  const rl = await checkRateLimit(`login:${ip}`, 15, 300);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many login attempts. Please wait ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid credentials" },
      { status: 400 }
    );
  }

  const rawId = parsed.data.identifier.trim();
  const isEmail = rawId.includes("@");
  await connectDB();

  const user = await User.findOne(
    isEmail ? { email: rawId.toLowerCase() } : { phone: normalizeIndianPhone(rawId) }
  );

  if (!user || !user.passwordHash) {
    return NextResponse.json({ error: "Invalid email/mobile or password." }, { status: 401 });
  }
  if (user.isBlocked) {
    return NextResponse.json(
      { error: "Your account has been restricted. Contact store support at +91 8824638410." },
      { status: 403 }
    );
  }

  const ok = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!ok) {
    return NextResponse.json({ error: "Invalid email/mobile or password." }, { status: 401 });
  }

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
