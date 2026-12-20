import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseServer } from "@/lib/supabase/server";

const schema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  consent: z.literal(true, { message: "Please confirm that you agree to receive emails." }),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? "";
    return NextResponse.json({ ok: false, message: msg.includes("agree") ? msg : "Please enter a valid email address." }, { status: 422 });
  }
  const supabase = await supabaseServer();
  const { error } = await supabase.from("newsletter_subscribers").insert({ email: parsed.data.email });
  if (error && error.code !== "23505") {
    return NextResponse.json({ ok: false, message: "Something went wrong. Please try again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true, message: "Thank you — you’re on the list." });
}
