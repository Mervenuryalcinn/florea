export const ORDER_STATUS: Record<string, { label: string; tone: string }> = {
  awaiting_payment: { label: "Awaiting payment", tone: "bg-[#f6ecd9] text-[#7a5a1f]" },
  paid: { label: "Paid", tone: "bg-[#e5ede6] text-forest" },
  in_production: { label: "Being made", tone: "bg-[#efe3ea] text-burgundy" },
  shipped: { label: "Shipped", tone: "bg-[#e3ebf2] text-[#2d4f6b]" },
  delivered: { label: "Delivered", tone: "bg-[#e5ede6] text-forest" },
  cancelled: { label: "Cancelled", tone: "bg-[#eee] text-charcoal/60" },
};

export type OrderRow = {
  id: string;
  number: string;
  status: string;
  subtotal_minor: number;
  shipping_minor: number;
  total_minor: number;
  created_at: string;
  shipping_address: Record<string, string>;
  gift_note: string | null;
  card_message: string | null;
  order_items?: { id: string; name: string; options: Record<string, unknown>; unit_price_minor: number; quantity: number; product_slug: string | null }[];
};

export const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });
