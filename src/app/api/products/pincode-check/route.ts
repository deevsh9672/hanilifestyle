import { NextRequest, NextResponse } from "next/server";
import { isValidPincode } from "@/lib/format";
import { getStoreSettings } from "@/lib/data-service";

export async function GET(req: NextRequest) {
  const pincode = (req.nextUrl.searchParams.get("pincode") || "").trim();
  if (!isValidPincode(pincode)) {
    return NextResponse.json(
      { serviceable: false, message: "Please enter a valid 6-digit Indian pincode." },
      { status: 400 }
    );
  }

  const settings = await getStoreSettings();
  const isJaipurLocal = pincode.startsWith("302");
  const inList = (settings.serviceablePincodes || []).includes(pincode);
  const serviceable = settings.allowAllIndia || inList;

  if (!serviceable) {
    return NextResponse.json({
      serviceable: false,
      codAvailable: false,
      message: "Delivery is currently not available for this pincode.",
    });
  }

  return NextResponse.json({
    serviceable: true,
    codAvailable: Boolean(settings.codEnabled),
    estimatedDays: isJaipurLocal ? "1–2 business days" : pincode.startsWith("30") ? "2–4 business days" : "4–7 business days",
    message: isJaipurLocal
      ? "Express Jaipur delivery available (1–2 business days)."
      : "Delivery available to this pincode.",
  });
}
