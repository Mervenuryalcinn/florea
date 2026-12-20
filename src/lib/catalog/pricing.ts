/**
 * Pricing rules. The same rules are implemented in the database function
 * `public.place_order` — the server recalculates every order, so prices shown
 * here are for display only and can never be changed from the browser.
 * Keep both in sync (see supabase/migrations).
 */

export const BOUQUET_SIZES = [5, 9, 15] as const;
export type BouquetSize = (typeof BOUQUET_SIZES)[number];

/** Bouquets get 8% off the stem price, plus hand-tying and wrapping. */
export const BOUQUET_FACTOR_PERCENT = 92;
export const BOUQUET_WRAP_MINOR = 12_000;

export const FREE_SHIPPING_FROM_MINOR = 150_000;
export const SHIPPING_MINOR = 8_900;

export const WRAPPINGS = [
  { key: "kraft", name: "Natural kraft", priceMinor: 9_000, color: "#c9a77c" },
  { key: "silk", name: "Silk paper", priceMinor: 18_000, color: "#f1e4dc" },
  { key: "velvet-box", name: "Velvet hat box", priceMinor: 35_000, color: "#743c50" },
] as const;
export type WrappingKey = (typeof WRAPPINGS)[number]["key"];

export const RIBBONS = [
  { key: "champagne", name: "Champagne satin", color: "#c4a77d" },
  { key: "ivory", name: "Ivory silk", color: "#f3ece2" },
  { key: "burgundy", name: "Burgundy velvet", color: "#743c50" },
  { key: "forest", name: "Forest green", color: "#263e35" },
  { key: "blush", name: "Blush", color: "#e2b2b3" },
] as const;
export type RibbonKey = (typeof RIBBONS)[number]["key"];

export const CUSTOM_MIN_STEMS = 3;
export const CUSTOM_MAX_STEMS = 40;

export function bouquetPrice(stemPriceMinor: number, size: number) {
  return Math.round((stemPriceMinor * size * BOUQUET_FACTOR_PERCENT) / 100) + BOUQUET_WRAP_MINOR;
}

export function shippingFor(subtotalMinor: number) {
  return subtotalMinor === 0 || subtotalMinor >= FREE_SHIPPING_FROM_MINOR ? 0 : SHIPPING_MINOR;
}

const formatter = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 });
export function formatPrice(minor: number) {
  return formatter.format(minor / 100);
}
