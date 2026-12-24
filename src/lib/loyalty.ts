/** Loyalty rules — mirrored in the database (place_order / apply_status). */
export const POINTS_PER_REDEEM_STEP = 100;
export const REDEEM_STEP_VALUE_MINOR = 500; // 100 points = ₺5
export const BIRTHDAY_POINTS = 200;
export const TIERS = [
  { key: "bronze", min: 0 },
  { key: "silver", min: 1000 },
  { key: "gold", min: 2500 },
  { key: "platinum", min: 5000 },
] as const;

/** Points usable on an order: whole steps of 100, at most half of the (discounted) subtotal. */
export function redeemablePoints(balance: number, subtotalAfterDiscountMinor: number) {
  const byBalance = Math.floor(Math.max(0, balance) / POINTS_PER_REDEEM_STEP) * POINTS_PER_REDEEM_STEP;
  const byHalf = Math.floor(subtotalAfterDiscountMinor / 2 / REDEEM_STEP_VALUE_MINOR) * POINTS_PER_REDEEM_STEP;
  return Math.max(0, Math.min(byBalance, byHalf));
}
export function pointsValue(points: number) {
  return (Math.floor(points / POINTS_PER_REDEEM_STEP) * REDEEM_STEP_VALUE_MINOR);
}
