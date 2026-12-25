import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB, isMongoConfigured } from "@/lib/db";
import {
  clearAuthCookie,
  getAdminSession,
  getClientIp,
  setAuthCookie,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { User } from "@/models/User";

const adminLoginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ admin: null }, { status: 401 });
  return NextResponse.json({
    admin: {
      id: session.sub,
      name: session.name,
      email: session.email,
      role: session.role,
    },
  });
}

export async function POST(req: NextRequest) {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "Configure MONGODB_URI and run scripts/create-admin.ts first." },
      { status: 503 }
    );
  }
  const ip = getClientIp(req);
  const rl = await checkRateLimit(`adminlogin:${ip}`, 10, 300);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many admin login attempts. Wait ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter valid email and password." }, { status: 400 });
  }

  await connectDB();
  const user = await User.findOne({
    email: parsed.data.email.toLowerCase(),
    role: { $in: ["OWNER", "STAFF"] },
  });

  if (!user || !user.passwordHash || user.isBlocked) {
    return NextResponse.json({ error: "Invalid admin credentials." }, { status: 401 });
  }
  const ok = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!ok) {
    return NextResponse.json({ error: "Invalid admin credentials." }, { status: 401 });
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = await signSessionToken(
    {
      sub: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
    },
    "admin",
    "12h"
  );

  const res = NextResponse.json({
    ok: true,
    admin: { id: String(user._id), name: user.name, email: user.email, role: user.role },
  });
  setAuthCookie(res, token, "admin");
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  clearAuthCookie(res, "admin");
  return res;
}
