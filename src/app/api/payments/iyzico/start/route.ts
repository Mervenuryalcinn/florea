import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseServer } from "@/lib/supabase/server";
import { iyzicoConfigured, initializeCheckout } from "@/lib/server/iyzico";

const body = z.object({ orderId: z.string().uuid() });

/** Creates an iyzico hosted payment page for one of the signed-in customer's orders. */
export async function POST(request: Request) {
  if (!iyzicoConfigured()) return NextResponse.json({ error: "payments_not_configured" }, { status: 503 });
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });

  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "sign_in" }, { status: 401 });

  // RLS guarantees the customer can only read their own order.
  const { data: order } = await supabase
    .from("orders")
    .select("id, number, status, total_minor, locale, email, shipping_address")
    .eq("id", parsed.data.orderId)
    .maybeSingle();
  if (!order) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (order.status !== "awaiting_payment") return NextResponse.json({ error: "already_paid" }, { status: 409 });

  const a = order.shipping_address as Record<string, string>;
  const origin = new URL(request.url).origin;
  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "85.34.78.112";
  const res = await initializeCheckout({
    orderId: order.id,
    orderNumber: order.number,
    totalMinor: order.total_minor,
    locale: order.locale === "tr" ? "tr" : "en",
    callbackUrl: `${origin}/api/payments/iyzico/callback?order=${order.id}`,
    buyer: { id: user.id, fullName: a.fullName, email: order.email ?? user.email ?? "", phone: a.phone, ip },
    address: { line: [a.line1, a.line2, a.district].filter(Boolean).join(", "), city: a.city, zip: a.postalCode },
  });

  if (res.status !== "success" || !res.paymentPageUrl) {
    console.error("iyzico initialize failed", res.errorCode, res.errorMessage);
    return NextResponse.json({ error: "provider_error", message: res.errorMessage }, { status: 502 });
  }
  return NextResponse.json({ url: res.paymentPageUrl });
}
