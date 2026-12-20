/**
 * Supabase connection. The publishable key is designed to be public (it only
 * allows what the database's row-level security policies allow), so these
 * fallbacks let the site work out of the box; override them with env vars.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://eahwrvwedkhckhogtodw.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_Max8GDPAzaD56jV1sSnZFA_FJrkLB1D";
