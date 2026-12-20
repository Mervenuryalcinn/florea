/** Friendly messages for Supabase auth errors. */
export function authMessage(message: string) {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "That email and password don’t match. Please try again.";
  if (m.includes("email not confirmed")) return "Please confirm your email first — we’ve sent you a link.";
  if (m.includes("already registered") || m.includes("already been registered")) return "An account with this email already exists. Try signing in.";
  if (m.includes("password should be")) return "Please choose a password of at least 8 characters.";
  if (m.includes("rate limit") || m.includes("too many")) return "Too many attempts. Please wait a minute and try again.";
  if (m.includes("same password")) return "Your new password must be different from the old one.";
  return message;
}

export function safeNext(next: string | null | undefined, fallback = "/account") {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}
