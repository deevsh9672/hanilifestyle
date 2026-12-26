import nodemailer from "nodemailer";
import { BRAND, ORDER_STATUS_LABELS, type OrderStatus } from "./constants";
import { formatINR } from "./format";

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

function escapeHtml(raw: unknown): string {
  return String(raw ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getTransporter() {
  const port = Number(process.env.SMTP_PORT || 465);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE !== "false" : port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

export async function verifySmtpConnection(): Promise<{ ok: boolean; error?: string }> {
  if (!isSmtpConfigured()) {
    return { ok: false, error: "SMTP_USER or SMTP_PASS is not configured in environment variables." };
  }
  try {
    const transporter = getTransporter();
    await transporter.verify();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "SMTP verification failed" };
  }
}

export async function sendEmail(params: {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<{ success: boolean; configured: boolean; messageId?: string; error?: string }> {
  const to = (params.to || "").trim();
  if (!to) return { success: false, configured: isSmtpConfigured(), error: "No recipient email" };

  if (!isSmtpConfigured()) {
    console.info(`[EMAIL-DEV-NOT-CONFIGURED] To: ${to} | Subject: ${params.subject}`);
    return {
      success: false,
      configured: false,
      error: "SMTP credentials (SMTP_USER / SMTP_PASS) are not configured yet.",
    };
  }

  try {
    const transporter = getTransporter();
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || `"${BRAND.name}" <${process.env.SMTP_USER}>`,
      to,
      subject: params.subject,
      html: params.html,
      replyTo: params.replyTo || process.env.SMTP_USER,
    });
    return { success: true, configured: true, messageId: info.messageId };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Email send failed";
    console.error("[EMAIL-ERROR]", message);
    return { success: false, configured: true, error: message };
  }
}

export interface EmailOrderItem {
  title: string;
  colour?: string;
  size?: string;
  sku?: string;
  quantity: number;
  lineTotal: number;
}

export interface EmailOrderAddress {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
}

export function buildOrderEmailHtml(params: {
  customerName: string;
  orderNumber: string;
  status: OrderStatus;
  grandTotal: number;
  note?: string;
  paymentMethod?: string;
  items?: EmailOrderItem[];
  shippingAddress?: EmailOrderAddress;
  pricing?: {
    subtotal?: number;
    couponCode?: string | null;
    couponDiscount?: number;
    shippingCharge?: number;
    codCharge?: number;
  };
  courier?: string;
  awbNumber?: string;
  isOwnerCopy?: boolean;
}): string {
  const statusLabel = ORDER_STATUS_LABELS[params.status] || params.status;
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://hanilifestyle.vercel.app").replace(
    /\/+$/,
    ""
  );
  const trackUrl = params.isOwnerCopy
    ? `${appUrl}/admin/orders`
    : `${appUrl}/account/orders/${encodeURIComponent(params.orderNumber)}`;

  const itemsHtml =
    params.items && params.items.length > 0
      ? `
        <table style="width:100%;border-collapse:collapse;margin-top:20px;font-size:13px;">
          <thead>
            <tr style="border-bottom:2px solid #E6DCD0;text-align:left;color:#5F5754;font-size:11px;text-transform:uppercase;letter-spacing:0.6px;">
              <th style="padding:8px 6px 8px 0;">Item</th>
              <th style="padding:8px 6px;text-align:center;">Qty</th>
              <th style="padding:8px 0 8px 6px;text-align:right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${params.items
              .map(
                (it) => `
              <tr style="border-bottom:1px solid #F2EADF;">
                <td style="padding:10px 6px 10px 0;">
                  <div style="font-weight:600;color:#222222;">${escapeHtml(it.title)}</div>
                  <div style="font-size:11px;color:#8A807A;">
                    ${[it.colour, it.size, it.sku].filter(Boolean).map(escapeHtml).join(" · ")}
                  </div>
                </td>
                <td style="padding:10px 6px;text-align:center;color:#222222;">${Number(it.quantity)}</td>
                <td style="padding:10px 0 10px 6px;text-align:right;font-weight:600;color:#3B1642;">${formatINR(it.lineTotal)}</td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>`
      : "";

  const pricingHtml = params.pricing
    ? `
      <table style="width:100%;margin-top:14px;font-size:13px;border-collapse:collapse;">
        ${
          params.pricing.subtotal !== undefined
            ? `<tr><td style="padding:3px 0;color:#5F5754;">Subtotal</td><td style="text-align:right;">${formatINR(params.pricing.subtotal)}</td></tr>`
            : ""
        }
        ${
          params.pricing.couponDiscount && params.pricing.couponDiscount > 0
            ? `<tr><td style="padding:3px 0;color:#047857;">Coupon (${escapeHtml(params.pricing.couponCode || "")})</td><td style="text-align:right;color:#047857;">−${formatINR(params.pricing.couponDiscount)}</td></tr>`
            : ""
        }
        ${
          params.pricing.shippingCharge !== undefined
            ? `<tr><td style="padding:3px 0;color:#5F5754;">Shipping</td><td style="text-align:right;">${params.pricing.shippingCharge === 0 ? "FREE" : formatINR(params.pricing.shippingCharge)}</td></tr>`
            : ""
        }
        ${
          params.pricing.codCharge && params.pricing.codCharge > 0
            ? `<tr><td style="padding:3px 0;color:#5F5754;">COD Handling Fee</td><td style="text-align:right;">${formatINR(params.pricing.codCharge)}</td></tr>`
            : ""
        }
        <tr style="border-top:2px solid #E6DCD0;">
          <td style="padding:10px 0 0;font-weight:700;font-size:15px;color:#3B1642;">Order Total</td>
          <td style="padding:10px 0 0;text-align:right;font-weight:700;font-size:15px;color:#3B1642;">${formatINR(params.grandTotal)}</td>
        </tr>
      </table>`
    : `<p style="margin:18px 0 0;font-size:14px;">Order Total: <strong>${formatINR(params.grandTotal)}</strong></p>`;

  const addressHtml = params.shippingAddress
    ? `
      <div style="margin-top:20px;background:#FBF7F0;border:1px solid #E6DCD0;border-radius:12px;padding:14px;font-size:12px;color:#5F5754;line-height:1.6;">
        <div style="font-weight:700;color:#3B1642;text-transform:uppercase;letter-spacing:0.6px;font-size:10px;margin-bottom:4px;">Delivery Address</div>
        <div style="font-weight:600;color:#222222;">${escapeHtml(params.shippingAddress.fullName)} · ${escapeHtml(params.shippingAddress.phone)}</div>
        <div>${escapeHtml(params.shippingAddress.line1)}${params.shippingAddress.line2 ? `, ${escapeHtml(params.shippingAddress.line2)}` : ""}</div>
        <div>${escapeHtml(params.shippingAddress.city)}, ${escapeHtml(params.shippingAddress.state)} — ${escapeHtml(params.shippingAddress.pincode)}</div>
        ${params.paymentMethod ? `<div style="margin-top:6px;">Payment: <strong style="color:#3B1642;">${escapeHtml(params.paymentMethod)}</strong></div>` : ""}
      </div>`
    : "";

  const trackingHtml =
    params.awbNumber || params.courier
      ? `
      <div style="margin-top:14px;background:#F3EDF5;border-radius:12px;padding:12px 14px;font-size:12px;color:#3B1642;">
        <strong>Shipment Details:</strong>
        ${params.courier ? escapeHtml(params.courier) : "Courier Partner"}
        ${params.awbNumber ? ` · AWB: <strong style="font-family:monospace;">${escapeHtml(params.awbNumber)}</strong>` : ""}
      </div>`
      : "";

  return `
  <!doctype html>
  <html>
    <body style="margin:0;padding:0;background:#FBF7F0;font-family:Inter,Arial,sans-serif;color:#222222;">
      <div style="padding:24px 12px;">
        <div style="max-width:580px;margin:0 auto;background:#FFFFFF;border:1px solid #E6DCD0;border-radius:18px;overflow:hidden;">
          <div style="background:#3B1642;padding:24px 26px;color:#FBF7F0;">
            <h1 style="margin:0;font-family:Georgia,serif;font-size:24px;letter-spacing:0.3px;">${BRAND.name}</h1>
            <p style="margin:4px 0 0;font-size:11px;color:#E8892B;text-transform:uppercase;letter-spacing:1.6px;">${BRAND.tagline}</p>
          </div>
          <div style="padding:26px;">
            <p style="margin:0 0 10px;font-size:15px;">
              ${params.isOwnerCopy ? "Store Alert — New Order Update" : `Hello <strong>${escapeHtml(params.customerName)}</strong>,`}
            </p>
            <p style="margin:0 0 16px;font-size:14px;color:#423B39;">
              ${
                params.isOwnerCopy
                  ? `Customer <strong>${escapeHtml(params.customerName)}</strong> — Order <strong>${escapeHtml(params.orderNumber)}</strong>:`
                  : `Your order <strong>${escapeHtml(params.orderNumber)}</strong> has been updated to:`
              }
            </p>
            <div style="display:inline-block;background:#FDF1E3;border:1px solid #E8892B;color:#3B1642;font-weight:700;padding:8px 18px;border-radius:999px;font-size:13px;letter-spacing:0.4px;">
              ${escapeHtml(statusLabel)}
            </div>
            ${params.note ? `<p style="margin:14px 0 0;color:#5F5754;font-size:13px;line-height:1.5;">${escapeHtml(params.note)}</p>` : ""}
            ${trackingHtml}
            ${itemsHtml}
            ${pricingHtml}
            ${addressHtml}
            <div style="margin-top:26px;text-align:center;">
              <a href="${trackUrl}" style="display:inline-block;background:#3B1642;color:#FBF7F0;text-decoration:none;padding:13px 26px;border-radius:999px;font-size:13px;font-weight:600;letter-spacing:0.3px;">
                ${params.isOwnerCopy ? "Open Admin Orders" : "Track Your Order & Invoice"}
              </a>
            </div>
            <div style="margin-top:26px;padding-top:16px;border-top:1px solid #EFE8DE;font-size:11px;color:#8A807A;text-align:center;line-height:1.6;">
              Questions? Call or WhatsApp us at <strong style="color:#3B1642;">${BRAND.phoneDisplay}</strong><br />
              ${BRAND.addressFull}
            </div>
          </div>
        </div>
      </div>
    </body>
  </html>`;
}
