import { NextResponse } from "next/server";
import { retrieveCheckout, toMinor } from "@/lib/server/iyzico";
import { supabaseAnon } from "@/lib/supabase/anon";
import { sendStatusEmail } from "@/lib/server/email";

/**
 * iyzico posts the customer back here with a token. The order is marked paid
 * only after we ask iyzico directly for the result and the amounts match —
 * never because the browser says so.
 */
export async function POST(request: Request) {
  const url = new URL(request.url);
  const orderId = url.searchParams.get("order") ?? "";
  const back = (state: "success" | "failed") =>
    NextResponse.redirect(new URL(`/account/orders/${orderId}?payment=${state}`, url.origin), 303);

  if (!/^[0-9a-f-]{36}$/i.test(orderId)) return NextResponse.redirect(new URL("/account", url.origin), 303);

  const form = await request.formData().catch(() => null);
  const token = String(form?.get("token") ?? "");
  if (!token) return back("failed");

  const result = await retrieveCheckout(token);
  const ok =
    result.status === "success" &&
    result.paymentStatus === "SUCCESS" &&
    result.conversationId === orderId &&
    result.fraudStatus === 1;
  if (!ok) {
    console.warn("iyzico payment not successful", result.paymentStatus, result.fraudStatus, result.errorMessage);
    return back("failed");
  }

  const { data, error } = await supabaseAnon().rpc("confirm_payment", {
    p_secret: process.env.PAYMENT_CONFIRM_SECRET ?? "",
    p_order: orderId,
    p_provider: "iyzico",
    p_reference: result.paymentId ?? token,
    p_paid_minor: toMinor(result.price),
  });
  if (error) {
    console.error("confirm_payment failed", error.message);
    return back("failed");
  }
  const r = data as { already: boolean; email: string; locale: string; number: string; points?: number };
  if (!r.already && r.email) {
    await sendStatusEmail({ email: r.email, locale: r.locale, id: orderId, number: r.number, status: "paid", points: r.points });
  }
  return back("success");
}
