import { NextResponse } from "next/server";
import { supabaseAnon } from "@/lib/supabase/anon";
import { sendReminder } from "@/lib/server/email";

/**
 * Daily job (vercel.json → crons). Vercel sends `Authorization: Bearer $CRON_SECRET`.
 * Sends gift-calendar reminders and adds birthday points.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const { data, error } = await supabaseAnon().rpc("due_reminders", { p_secret: secret });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const rows = (data ?? []) as { email: string; full_name: string | null; locale: string; kind: "gift" | "birthday"; label: string | null; person: string | null; days_left: number }[];
  let sent = 0;
  for (const r of rows) {
    if (!r.email) continue;
    const ok = await sendReminder({ email: r.email, locale: r.locale, kind: r.kind, fullName: r.full_name, label: r.label, person: r.person, daysLeft: r.days_left });
    if (ok) sent++;
  }
  return NextResponse.json({ due: rows.length, sent });
}
