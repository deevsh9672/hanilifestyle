import nodemailer from "nodemailer";
import { BRAND, ORDER_STATUS_LABELS, type OrderStatus } from "./constants";
import { formatINR } from "./format";

export function isSmtpConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

function getTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 465),
    secure: process.env.SMTP_SECURE !== "false",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

export async function sendEmail(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ success: boolean; error?: string }> {
  if (!params.to) return { success: false, error: "No recipient email" };
  if (!isSmtpConfigured()) {
    console.info(`[EMAIL-DEV] To: ${params.to} | Subject: ${params.subject}`);
    return { success: true };
  }
  try {
    const transporter = getTransporter();
    await transporter.sendMail({
      from: process.env.SMTP_FROM || `"${BRAND.name}" <${process.env.SMTP_USER}>`,
      to: params.to,
      subject: params.subject,
      html: params.html,
    });
    return { success: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Email send failed";
    console.error("[EMAIL-ERROR]", message);
    return { success: false, error: message };
  }
}

export function buildOrderEmailHtml(params: {
  customerName: string;
  orderNumber: string;
  status: OrderStatus;
  grandTotal: number;
  note?: string;
}): string {
  const statusLabel = ORDER_STATUS_LABELS[params.status] || params.status;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://hanilifestyle.vercel.app";
  return `
  <div style="font-family:Inter,Arial,sans-serif;background:#FBF7F0;padding:24px;color:#222222;">
    <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E6DCD0;border-radius:16px;overflow:hidden;">
      <div style="background:#3B1642;padding:22px 24px;color:#FBF7F0;">
        <h1 style="margin:0;font-family:Georgia,serif;font-size:22px;">${BRAND.name}</h1>
        <p style="margin:4px 0 0;font-size:12px;color:#E8892B;letter-spacing:1px;">${BRAND.tagline}</p>
      </div>
      <div style="padding:24px;">
        <p style="margin:0 0 12px;">Hello <strong>${params.customerName}</strong>,</p>
        <p style="margin:0 0 16px;">Your order <strong>${params.orderNumber}</strong> is now:</p>
        <div style="display:inline-block;background:#FDF1E3;border:1px solid #E8892B;color:#3B1642;font-weight:700;padding:8px 16px;border-radius:999px;font-size:14px;">
          ${statusLabel}
        </div>
        ${params.note ? `<p style="margin:16px 0 0;color:#5F5754;font-size:14px;">${params.note}</p>` : ""}
        <p style="margin:18px 0 0;font-size:14px;">Order Total: <strong>${formatINR(params.grandTotal)}</strong></p>
        <div style="margin-top:24px;">
          <a href="${appUrl}/account/orders/${params.orderNumber}" style="display:inline-block;background:#3B1642;color:#FBF7F0;text-decoration:none;padding:12px 22px;border-radius:999px;font-size:14px;font-weight:600;">
            Track Your Order
          </a>
        </div>
        <p style="margin:24px 0 0;font-size:12px;color:#8A807A;">
          Need help? Call or WhatsApp us at ${BRAND.phoneDisplay} · ${BRAND.locationShort}
        </p>
      </div>
    </div>
  </div>`;
}
