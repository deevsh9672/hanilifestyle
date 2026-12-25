import crypto from "crypto";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { COOKIE_NAMES } from "./constants";

export type UserRole = "CUSTOMER" | "OWNER" | "STAFF";

export interface SessionPayload {
  sub: string;
  name: string;
  email?: string;
  phone?: string;
  role: UserRole;
  kind: "customer" | "admin";
}

function getSecret(kind: "customer" | "admin"): Uint8Array {
  const envVal =
    kind === "admin"
      ? process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET
      : process.env.JWT_SECRET;
  const fallback =
    kind === "admin"
      ? "dev-only-hani-admin-secret-change-in-production-32bytes!"
      : "dev-only-hani-customer-secret-change-in-production-32bytes!";
  if (process.env.NODE_ENV === "production" && !envVal) {
    throw new Error(`Missing ${kind === "admin" ? "ADMIN_JWT_SECRET" : "JWT_SECRET"} in production`);
  }
  return new TextEncoder().encode(envVal || fallback);
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  if (!plain || !hash) return false;
  return bcrypt.compare(plain, hash);
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function generateNumericOtp(): string {
  return crypto.randomInt(100000, 999999).toString();
}

export function timingSafeEqualHex(a: string, b: string): boolean {
  try {
    const bufA = Buffer.from(a, "hex");
    const bufB = Buffer.from(b, "hex");
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

export async function signSessionToken(
  payload: Omit<SessionPayload, "kind">,
  kind: "customer" | "admin",
  expiresIn = kind === "admin" ? "12h" : "7d"
): Promise<string> {
  return new SignJWT({ ...payload, kind })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(getSecret(kind));
}

export async function verifySessionToken(
  token: string,
  kind: "customer" | "admin"
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret(kind));
    if (payload.kind !== kind || !payload.sub || !payload.role) return null;
    return {
      sub: String(payload.sub),
      name: String(payload.name || ""),
      email: payload.email ? String(payload.email) : undefined,
      phone: payload.phone ? String(payload.phone) : undefined,
      role: payload.role as UserRole,
      kind,
    };
  } catch {
    return null;
  }
}

export async function getCustomerSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAMES.customer)?.value;
  if (!token) return null;
  return verifySessionToken(token, "customer");
}

export async function getAdminSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAMES.admin)?.value;
  if (!token) return null;
  const session = await verifySessionToken(token, "admin");
  if (!session || (session.role !== "OWNER" && session.role !== "STAFF")) {
    return null;
  }
  return session;
}

function shouldUseSecureCookie(): boolean {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "";
  if (appUrl) return appUrl.startsWith("https://");
  return process.env.NODE_ENV === "production";
}

export function setAuthCookie(
  res: NextResponse,
  token: string,
  kind: "customer" | "admin"
) {
  const cookieName = kind === "admin" ? COOKIE_NAMES.admin : COOKIE_NAMES.customer;
  const maxAge = kind === "admin" ? 60 * 60 * 12 : 60 * 60 * 24 * 7;
  res.cookies.set(cookieName, token, {
    httpOnly: true,
    secure: shouldUseSecureCookie(),
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

export function clearAuthCookie(res: NextResponse, kind: "customer" | "admin") {
  const cookieName = kind === "admin" ? COOKIE_NAMES.admin : COOKIE_NAMES.customer;
  res.cookies.set(cookieName, "", {
    httpOnly: true,
    secure: shouldUseSecureCookie(),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}
