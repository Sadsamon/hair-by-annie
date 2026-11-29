import { NextResponse } from "next/server";
import { statusLookupSchema } from "@/lib/booking/schema";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400, headers });
  }
  const parsed = statusLookupSchema.safeParse(body);
  // Same answer for a malformed and an unknown reference, so nothing can be guessed from it.
  if (!parsed.success) return NextResponse.json({ ok: false, error: "not_found" }, { status: 404, headers });

  let supabase;
  try {
    supabase = createAdminClient();
  } catch {
    return NextResponse.json({ ok: false, error: "server" }, { status: 500, headers });
  }

  const { data, error } = await supabase.rpc("get_booking_status", {
    p_reference: parsed.data.reference,
    p_phone: parsed.data.phone,
  });
  if (error) return NextResponse.json({ ok: false, error: "server" }, { status: 500, headers });
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) return NextResponse.json({ ok: false, error: "not_found" }, { status: 404, headers });

  return NextResponse.json({ ok: true, booking: row }, { headers });
}
