import { NextResponse } from "next/server";
import { getStoreSettings } from "@/lib/data-service";

export async function GET() {
  const s = await getStoreSettings();
  return NextResponse.json({
    storeName: s.storeName,
    tagline: s.tagline,
    phone: s.phone,
    whatsapp: s.whatsapp,
    email: s.email,
    addressLines: s.addressLines,
    city: s.city,
    state: s.state,
    pincode: s.pincode,
    storeHours: s.storeHours,
    shippingCharge: s.shippingCharge,
    freeShippingThreshold: s.freeShippingThreshold,
    codEnabled: s.codEnabled,
    codCharge: s.codCharge,
    maxCodAmount: s.maxCodAmount,
    allowAllIndia: s.allowAllIndia,
  });
}
