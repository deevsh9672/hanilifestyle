import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { ReturnRequest } from "@/models/ReturnRequest";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";

const patchSchema = z.object({
  returnId: z.string().min(1),
  status: z.enum(["REQUESTED", "APPROVED", "REJECTED", "RECEIVED", "REFUNDED"]),
  adminNote: z.string().max(400).optional().default(""),
  restock: z.boolean().optional().default(false),
});

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (admin.role !== "OWNER") return NextResponse.json({ error: "Owner access required" }, { status: 403 });
  if (!isMongoConfigured()) return NextResponse.json({ returns: [] });
  await connectDB();
  const returns = await ReturnRequest.find().sort({ createdAt: -1 }).limit(100).lean();
  return NextResponse.json({ returns });
}

export async function PATCH(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (admin.role !== "OWNER") return NextResponse.json({ error: "Owner access required" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  await connectDB();
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const rr = await ReturnRequest.findById(parsed.data.returnId).session(session);
      if (!rr) throw new Error("Return request not found");

      rr.status = parsed.data.status;
      rr.adminNote = parsed.data.adminNote;

      if (parsed.data.restock && !rr.restocked && ["RECEIVED", "REFUNDED"].includes(parsed.data.status)) {
        for (const item of rr.items) {
          await Product.findOneAndUpdate(
            { _id: item.product, "variants.sku": item.sku },
            {
              $inc: {
                "variants.$.stock": item.quantity,
                totalStock: item.quantity,
              },
            },
            { session }
          );
        }
        rr.restocked = true;
      }
      await rr.save({ session });

      if (parsed.data.status === "RECEIVED") {
        await Order.findByIdAndUpdate(
          rr.order,
          { $set: { orderStatus: "RETURNED" } },
          { session }
        );
      } else if (parsed.data.status === "REFUNDED") {
        await Order.findByIdAndUpdate(
          rr.order,
          { $set: { orderStatus: "REFUNDED", paymentStatus: "REFUNDED" } },
          { session }
        );
      }
    });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  } finally {
    await session.endSession();
  }

  return NextResponse.json({ ok: true });
}
