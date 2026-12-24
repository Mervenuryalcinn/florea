import type { Dict } from "@/lib/i18n/dict";

/** Friendly, localised messages for Supabase auth errors. */
export function authMessage(message: string, e: Dict["auth"]["errors"]) {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return e.invalidLogin;
  if (m.includes("email not confirmed")) return e.notConfirmed;
  if (m.includes("already registered") || m.includes("already been registered")) return e.exists;
  if (m.includes("password should be")) return e.short;
  if (m.includes("rate limit") || m.includes("too many")) return e.rate;
  if (m.includes("same password")) return e.same;
  return message;
}

export function safeNext(next: string | null | undefined, fallback = "/account") {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}
