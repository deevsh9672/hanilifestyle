import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth";
import { normalizeIndianPhone } from "@/lib/format";
import { User } from "@/models/User";

export async function GET() {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ user: null });

  if (isMongoConfigured()) {
    try {
      await connectDB();
      const user = await User.findById(session.sub)
        .select("name email phone role addresses isEmailVerified isPhoneVerified")
        .lean();
      if (!user) return NextResponse.json({ user: null });
      return NextResponse.json({
        user: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          addresses: user.addresses || [],
        },
      });
    } catch {
      // fallback to session payload
    }
  }

  return NextResponse.json({
    user: {
      id: session.sub,
      name: session.name,
      email: session.email,
      phone: session.phone,
      role: session.role,
      addresses: [],
    },
  });
}

const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().optional().or(z.literal("")),
});

export async function PATCH(req: NextRequest) {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid profile details" }, { status: 400 });
  }
  await connectDB();
  const update: Record<string, string> = { name: parsed.data.name };
  if (parsed.data.phone) update.phone = normalizeIndianPhone(parsed.data.phone);
  const updated = await User.findByIdAndUpdate(
    session.sub,
    { $set: update },
    { new: true }
  ).select("name email phone role");
  return NextResponse.json({ ok: true, user: updated });
}
