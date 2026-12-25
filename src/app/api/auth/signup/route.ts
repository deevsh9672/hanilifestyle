import { NextRequest, NextResponse } from "next/server";
import { connectDB, isMongoConfigured } from "@/lib/db";
import {
  getClientIp,
  hashPassword,
  setAuthCookie,
  signSessionToken,
} from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { normalizeIndianPhone } from "@/lib/format";
import { signupSchema } from "@/lib/validation";
import { User } from "@/models/User";

export async function POST(req: NextRequest) {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "Database is not connected yet. Configure MONGODB_URI in .env to create accounts." },
      { status: 503 }
    );
  }

  const ip = getClientIp(req);
  const rl = await checkRateLimit(`signup:${ip}`, 10, 600);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many signup attempts. Try again in ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid signup details" },
      { status: 400 }
    );
  }

  const email = parsed.data.email ? parsed.data.email.toLowerCase() : undefined;
  const phone = parsed.data.phone ? normalizeIndianPhone(parsed.data.phone) : undefined;
  if (!email && !phone) {
    return NextResponse.json(
      { error: "Please provide at least an email address or mobile number." },
      { status: 400 }
    );
  }

  await connectDB();
  const conflictOr: Record<string, string>[] = [];
  if (email) conflictOr.push({ email });
  if (phone) conflictOr.push({ phone });
  const existing = await User.findOne({ $or: conflictOr }).lean();
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email or mobile number already exists." },
      { status: 409 }
    );
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const user = await User.create({
    name: parsed.data.name,
    ...(email ? { email } : {}),
    ...(phone ? { phone } : {}),
    passwordHash,
    role: "CUSTOMER",
    lastLoginAt: new Date(),
  });

  const token = await signSessionToken(
    {
      sub: String(user._id),
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: "CUSTOMER",
    },
    "customer"
  );

  const res = NextResponse.json({
    ok: true,
    user: { id: String(user._id), name: user.name, email: user.email, phone: user.phone, role: "CUSTOMER" },
  });
  setAuthCookie(res, token, "customer");
  return res;
}
