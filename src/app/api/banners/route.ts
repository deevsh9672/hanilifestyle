import { NextResponse } from "next/server";
import { getActiveBanners } from "@/lib/data-service";

export async function GET() {
  const banners = await getActiveBanners();
  return NextResponse.json({ banners });
}
