import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseServer } from "@/lib/supabase/server";

import { dict } from "@/lib/i18n/dict";

const schema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  consent: z.literal(true, { message: "consent" }),
  locale: z.enum(["en", "tr"]).optional(),
});

export async function POST(request: Request) {
  const raw = (await request.json().catch(() => null)) as { locale?: string } | null;
  const t = dict(raw?.locale === "tr" ? "tr" : "en").newsletter;
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const consent = parsed.error.issues.some((i) => i.message === "consent");
    return NextResponse.json({ ok: false, message: consent ? t.needConsent : t.invalid }, { status: 422 });
  }
  const supabase = await supabaseServer();
  const { error } = await supabase.from("newsletter_subscribers").insert({ email: parsed.data.email });
  if (error && error.code !== "23505") {
    return NextResponse.json({ ok: false, message: t.error }, { status: 500 });
  }
  return NextResponse.json({ ok: true, message: t.thanks });
}
