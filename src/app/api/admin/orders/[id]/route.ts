import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseServer } from "@/lib/supabase/server";
import { emailConfigured, sendStatusEmail } from "@/lib/server/email";

const body = z.object({
  status: z.enum(["awaiting_payment", "paid", "in_production", "shipped", "delivered", "cancelled"]),
  carrier: z.string().max(40).optional().default(""),
  tracking: z.string().max(60).optional().default(""),
  trackingUrl: z.union([z.literal(""), z.string().url().startsWith("https://").max(300)]).optional().default(""),
});

/** Admin-only (enforced in the database): update status/shipping and email the customer. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "invalid_request" }, { status: 400 });

  const supabase = await supabaseServer();
  const { data, error } = await supabase.rpc("admin_update_order", {
    p_order: id,
    p_status: parsed.data.status,
    p_carrier: parsed.data.carrier,
    p_tracking: parsed.data.tracking,
    p_tracking_url: parsed.data.trackingUrl,
  });
  if (error) return NextResponse.json({ error: error.message.includes("forbidden") ? "forbidden" : "failed" }, { status: error.message.includes("forbidden") ? 403 : 400 });

  const r = data as { number: string; email: string | null; locale: string; status: string; previous: string; carrier: string | null; tracking_number: string | null; tracking_url: string | null };
  let emailed = false;
  if (r.email && r.status !== r.previous && ["paid", "shipped", "delivered", "cancelled"].includes(r.status)) {
    let points: number | undefined;
    if (r.status === "paid") {
      const { data: o } = await supabase.from("orders").select("points_earned").eq("id", id).maybeSingle();
      points = o?.points_earned ?? undefined;
    }
    emailed = await sendStatusEmail({
      email: r.email,
      locale: r.locale,
      id,
      number: r.number,
      status: r.status,
      carrier: r.carrier,
      trackingNumber: r.tracking_number,
      trackingUrl: r.tracking_url,
      points,
    });
  }
  return NextResponse.json({ ok: true, emailed, emailConfigured: emailConfigured() });
}
