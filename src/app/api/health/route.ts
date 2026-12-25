import { NextResponse } from "next/server";
import { isMongoConfigured } from "@/lib/db";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { isRazorpayConfigured } from "@/lib/razorpay";
import { isSmtpConfigured } from "@/lib/email";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "Hani Life Style API",
    timestamp: new Date().toISOString(),
    integrations: {
      mongodb: isMongoConfigured(),
      cloudinary: isCloudinaryConfigured(),
      razorpay: isRazorpayConfigured(),
      smtp: isSmtpConfigured(),
    },
  });
}
