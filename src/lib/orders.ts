import { intlLocale, type Locale } from "@/lib/i18n/config";

export const ORDER_STATUSES = ["awaiting_payment", "paid", "in_production", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_TONE: Record<string, string> = {
  awaiting_payment: "bg-[#f6ecd9] text-[#7a5a1f]",
  paid: "bg-[#e5ede6] text-forest",
  in_production: "bg-[#efe3ea] text-burgundy",
  shipped: "bg-[#e3ebf2] text-[#2d4f6b]",
  delivered: "bg-[#e5ede6] text-forest",
  cancelled: "bg-[#eee] text-charcoal/60",
};

export type OrderItemRow = {
  id: string;
  name: string;
  options: Record<string, unknown>;
  unit_price_minor: number;
  quantity: number;
  product_slug: string | null;
};

export type OrderRow = {
  id: string;
  user_id?: string;
  number: string;
  status: string;
  email?: string | null;
  locale?: string | null;
  subtotal_minor: number;
  shipping_minor: number;
  total_minor: number;
  discount_minor?: number;
  coupon_code?: string | null;
  points_redeemed?: number;
  points_discount_minor?: number;
  points_earned?: number;
  payment_provider?: string | null;
  payment_reference?: string | null;
  paid_at?: string | null;
  carrier?: string | null;
  tracking_number?: string | null;
  tracking_url?: string | null;
  shipped_at?: string | null;
  created_at: string;
  shipping_address: Record<string, string>;
  gift_note: string | null;
  card_message: string | null;
  order_items?: OrderItemRow[];
};

export function dateFormatter(locale: Locale, withTime = false) {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" } : {}),
  });
}

/**
 * Common carriers for the admin dropdown. We link to each carrier's own site;
 * for a direct link to the parcel, the admin pastes the exact tracking URL.
 */
export const CARRIERS = [
  { key: "Yurtiçi Kargo", site: "https://www.yurticikargo.com" },
  { key: "Aras Kargo", site: "https://www.araskargo.com.tr" },
  { key: "MNG Kargo", site: "https://www.mngkargo.com.tr" },
  { key: "PTT Kargo", site: "https://www.ptt.gov.tr" },
  { key: "Sürat Kargo", site: "https://www.suratkargo.com.tr" },
  { key: "UPS", site: "https://www.ups.com" },
  { key: "DHL", site: "https://www.dhl.com" },
] as const;

export function trackingLink(carrier: string | null | undefined, custom?: string | null) {
  if (custom && custom.startsWith("https://")) return custom;
  return CARRIERS.find((c) => c.key === carrier)?.site ?? null;
}
