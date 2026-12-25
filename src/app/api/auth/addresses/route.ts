import { NextRequest, NextResponse } from "next/server";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth";
import { addressSchema } from "@/lib/validation";
import { User } from "@/models/User";

export async function GET() {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isMongoConfigured()) return NextResponse.json({ addresses: [] });
  await connectDB();
  const user = await User.findById(session.sub).select("addresses").lean();
  return NextResponse.json({ addresses: user?.addresses || [] });
}

export async function POST(req: NextRequest) {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const parsed = addressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid address" },
      { status: 400 }
    );
  }
  await connectDB();
  const user = await User.findById(session.sub);
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
  if (parsed.data.isDefault || user.addresses.length === 0) {
    user.addresses.forEach((a: { isDefault: boolean }) => {
      a.isDefault = false;
    });
  }
  user.addresses.push({ ...parsed.data, isDefault: parsed.data.isDefault || user.addresses.length === 0 });
  await user.save();
  return NextResponse.json({ ok: true, addresses: user.addresses });
}

export async function DELETE(req: NextRequest) {
  const session = await getCustomerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Address ID required" }, { status: 400 });
  await connectDB();
  const user = await User.findByIdAndUpdate(
    session.sub,
    { $pull: { addresses: { _id: id } } },
    { new: true }
  ).select("addresses");
  return NextResponse.json({ ok: true, addresses: user?.addresses || [] });
}
