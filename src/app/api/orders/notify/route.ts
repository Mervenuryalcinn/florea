import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseServer } from "@/lib/supabase/server";
import { sendOrderReceived } from "@/lib/server/email";
import { iyzicoConfigured } from "@/lib/server/iyzico";

/** Sends the "order received" email for the signed-in customer's own order. */
export async function POST(request: Request) {
  const parsed = z.object({ orderId: z.string().uuid() }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });
  const supabase = await supabaseServer();
  const { data: order } = await supabase
    .from("orders")
    .select("id, number, email, locale, total_minor, created_at")
    .eq("id", parsed.data.orderId)
    .maybeSingle();
  if (!order?.email) return NextResponse.json({ ok: false }, { status: 404 });
  // Only for orders placed in the last few minutes, so the endpoint can't be used to resend mail repeatedly.
  if (Date.now() - new Date(order.created_at).getTime() > 10 * 60 * 1000) return NextResponse.json({ ok: false }, { status: 409 });
  const sent = await sendOrderReceived({
    email: order.email,
    locale: order.locale,
    id: order.id,
    number: order.number,
    totalMinor: order.total_minor,
    paymentEnabled: iyzicoConfigured(),
  });
  return NextResponse.json({ ok: sent });
}
