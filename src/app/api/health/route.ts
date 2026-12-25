import { NextResponse } from "next/server";
import { isMongoConfigured } from "@/lib/db";
import { isRazorpayConfigured } from "@/lib/razorpay";
import { isSmtpConfigured } from "@/lib/email";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "Hani Life Style API",
    timestamp: new Date().toISOString(),
    integrations: {
      mongodb: isMongoConfigured(),
      mediaStorage: isMongoConfigured() ? "mongodb" : "local-static",
      razorpay: isRazorpayConfigured(),
      smtp: isSmtpConfigured(),
    },
  });
}
