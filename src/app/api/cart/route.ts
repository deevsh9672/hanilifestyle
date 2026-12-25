import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth";
import {
  attachGuestTokenCookie,
  getOrCreateGuestToken,
  loadHydratedCart,
  readPreviewCartCookie,
  writePreviewCartCookie,
} from "@/lib/cart-server";
import { SAMPLE_PRODUCTS } from "@/lib/sample-data";
import { Cart } from "@/models/Cart";
import { Product } from "@/models/Product";

const addSchema = z.object({
  productId: z.string().min(1),
  variantSku: z.string().min(1),
  quantity: z.number().int().min(1).max(20).optional().default(1),
});

const patchSchema = z.object({
  variantSku: z.string().min(1).optional(),
  quantity: z.number().int().min(0).max(20).optional(),
  couponCode: z.string().trim().max(30).nullable().optional(),
});

export async function GET(req: NextRequest) {
  const pm = req.nextUrl.searchParams.get("paymentMethod") === "COD" ? "COD" : "RAZORPAY";
  const cart = await loadHydratedCart(pm);
  return NextResponse.json(cart);
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = addSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid cart item" }, { status: 400 });
  }
  const { productId, variantSku, quantity } = parsed.data;
  const skuUpper = variantSku.toUpperCase();

  if (isMongoConfigured()) {
    try {
      await connectDB();
      const product = await Product.findOne({ _id: productId, isActive: true }).lean();
      if (!product) {
        return NextResponse.json({ error: "Product not found" }, { status: 404 });
      }
      const variant = (product.variants || []).find(
        (v: { sku: string }) => v.sku.toUpperCase() === skuUpper
      );
      if (!variant || variant.stock <= 0) {
        return NextResponse.json({ error: "Selected variant is out of stock" }, { status: 400 });
      }

      const session = await getCustomerSession();
      const guest = session ? null : await getOrCreateGuestToken();
      const filter = session ? { user: session.sub } : { guestToken: guest!.token };

      let cart = await Cart.findOne(filter);
      if (!cart) {
        cart = new Cart({
          ...filter,
          items: [],
          expiresAt: session ? undefined : new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
        });
      }
      const idx = cart.items.findIndex(
        (i: { variantSku: string }) => i.variantSku.toUpperCase() === skuUpper
      );
      if (idx >= 0) {
        cart.items[idx].quantity = Math.min(variant.stock, cart.items[idx].quantity + quantity);
      } else {
        cart.items.push({
          product: product._id,
          variantSku: skuUpper,
          quantity: Math.min(variant.stock, quantity),
        });
      }
      await cart.save();

      const res = NextResponse.json(await loadHydratedCart());
      if (guest?.isNew) attachGuestTokenCookie(res, guest.token);
      return res;
    } catch {
      // fall through to preview cookie
    }
  }

  // Preview cart fallback when MongoDB isn't configured yet
  const product = SAMPLE_PRODUCTS.find((p) => p._id === productId);
  const variant = product?.variants.find((v) => v.sku.toUpperCase() === skuUpper);
  if (!product || !variant || variant.stock <= 0) {
    return NextResponse.json({ error: "Variant unavailable" }, { status: 404 });
  }
  const preview = await readPreviewCartCookie();
  const idx = preview.items.findIndex((i) => i.variantSku.toUpperCase() === skuUpper);
  if (idx >= 0) {
    preview.items[idx].quantity = Math.min(variant.stock, preview.items[idx].quantity + quantity);
  } else {
    preview.items.push({
      productId: product._id,
      variantSku: skuUpper,
      quantity: Math.min(variant.stock, quantity),
    });
  }
  const totalQty = preview.items.reduce((s, i) => s + i.quantity, 0);
  const res = NextResponse.json({ ok: true, summary: { itemCount: totalQty } });
  writePreviewCartCookie(res, preview);
  return res;
}

export async function PATCH(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }
  const { variantSku, quantity, couponCode } = parsed.data;

  if (isMongoConfigured()) {
    try {
      await connectDB();
      const session = await getCustomerSession();
      const guest = session ? null : await getOrCreateGuestToken();
      const filter = session ? { user: session.sub } : { guestToken: guest!.token };
      const cart = await Cart.findOne(filter);
      if (cart) {
        if (variantSku && quantity !== undefined) {
          const skuUpper = variantSku.toUpperCase();
          if (quantity <= 0) {
            cart.items = cart.items.filter(
              (i: { variantSku: string }) => i.variantSku.toUpperCase() !== skuUpper
            );
          } else {
            const idx = cart.items.findIndex(
              (i: { variantSku: string }) => i.variantSku.toUpperCase() === skuUpper
            );
            if (idx >= 0) cart.items[idx].quantity = quantity;
          }
        }
        if (couponCode !== undefined) {
          cart.couponCode = couponCode ? couponCode.toUpperCase() : null;
        }
        await cart.save();
      }
      return NextResponse.json(await loadHydratedCart());
    } catch {
      // fall through
    }
  }

  const preview = await readPreviewCartCookie();
  if (variantSku && quantity !== undefined) {
    const skuUpper = variantSku.toUpperCase();
    if (quantity <= 0) {
      preview.items = preview.items.filter((i) => i.variantSku.toUpperCase() !== skuUpper);
    } else {
      const idx = preview.items.findIndex((i) => i.variantSku.toUpperCase() === skuUpper);
      if (idx >= 0) preview.items[idx].quantity = quantity;
    }
  }
  if (couponCode !== undefined) {
    preview.couponCode = couponCode ? couponCode.toUpperCase() : null;
  }
  const res = NextResponse.json({ ok: true });
  writePreviewCartCookie(res, preview);
  return res;
}

export async function DELETE() {
  if (isMongoConfigured()) {
    try {
      await connectDB();
      const session = await getCustomerSession();
      const guest = session ? null : await getOrCreateGuestToken();
      const filter = session ? { user: session.sub } : { guestToken: guest!.token };
      await Cart.deleteOne(filter);
      return NextResponse.json({ ok: true });
    } catch {
      // fall through
    }
  }
  const res = NextResponse.json({ ok: true });
  writePreviewCartCookie(res, { items: [], couponCode: null });
  return res;
}
