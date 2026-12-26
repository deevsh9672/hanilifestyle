import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { isSmtpConfigured, sendEmail, verifySmtpConnection } from "@/lib/email";

const bodySchema = z.object({
  to: z.string().trim().email("Enter a valid email address"),
});

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (admin.role !== "OWNER") return NextResponse.json({ error: "Owner access required" }, { status: 403 });

  const configured = isSmtpConfigured();
  return NextResponse.json({
    configured,
    host: process.env.SMTP_HOST || "",
    port: Number(process.env.SMTP_PORT || 465),
    from: process.env.SMTP_FROM || process.env.SMTP_USER || "",
    ...(configured ? { verify: await verifySmtpConnection() } : {}),
  });
}

export async function POST(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (admin.role !== "OWNER") return NextResponse.json({ error: "Owner access required" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid email" }, { status: 400 });
  }

  const res = await sendEmail({
    to: parsed.data.to,
    subject: "Test Email — Hani Life Style Order Notifications",
    html: `<div style="font-family:Inter,Arial,sans-serif;background:#FBF7F0;padding:24px;"><div style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #E6DCD0;border-radius:16px;padding:24px;"><h2 style="margin:0;color:#3B1642;font-family:Georgia,serif;">Hani Life Style</h2><p style="color:#E8892B;font-size:12px;margin:4px 0 16px;">SMTP Email Test Successful</p><p style="color:#222;font-size:14px;">Your real-time order notification emails are properly configured and delivering cleanly.</p></div></div>`,
  });

  if (!res.success) {
    return NextResponse.json(
      { ok: false, configured: res.configured, error: res.error || "Failed to send test email" },
      { status: res.configured ? 500 : 503 }
    );
  }
  return NextResponse.json({ ok: true, messageId: res.messageId });
}
