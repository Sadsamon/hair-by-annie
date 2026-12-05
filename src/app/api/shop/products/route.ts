import { NextResponse } from "next/server";
import { z } from "zod";
import { getPublicProductsByIds } from "@/lib/shop/products";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Public product details for the cart page: only products that are visible on the shop.
export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("ids") ?? "";
  const ids = raw.split(",").filter(Boolean).slice(0, 20);
  const parsed = z.array(z.uuid()).safeParse(ids);
  if (!parsed.success) return NextResponse.json({ products: [] }, { status: 400 });
  const products = await getPublicProductsByIds(parsed.data);
  return NextResponse.json({ products }, { headers: { "Cache-Control": "no-store" } });
}
