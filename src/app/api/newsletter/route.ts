import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  consent: z.literal(true, { message: "Please confirm that you agree to receive emails." }),
});

/**
 * Newsletter sign-up.
 * Stage 1: input is validated on the server, but nothing is stored yet —
 * persistence is connected in Stage 3 together with PostgreSQL. Until then the
 * endpoint says so honestly instead of pretending the address was saved.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Please enter a valid email address.";
    return NextResponse.json(
      { ok: false, message: message.includes("email") ? "Please enter a valid email address." : message },
      { status: 422 },
    );
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        message: "Demo mode: sign-ups are not stored yet. The newsletter goes live once the database is connected.",
      },
      { status: 503 },
    );
  }

  // Stage 3: upsert into NewsletterSubscriber via Prisma and send a confirmation email.
  return NextResponse.json(
    { ok: false, configured: false, message: "Newsletter storage arrives in Stage 3." },
    { status: 503 },
  );
}
