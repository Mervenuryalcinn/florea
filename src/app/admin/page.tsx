import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import { getT } from "@/lib/i18n/server";
import { formatPrice } from "@/lib/catalog/pricing";
import { ORDER_TONE, dateFormatter } from "@/lib/orders";

export default async function AdminHome() {
  const { t, locale } = await getT();
  const a = t.admin;
  const supabase = await supabaseServer();
  const weekAgo = new Date(Date.now() - 7 * 86_400_000).toISOString();
  const [{ data: orders }, { count: pendingReviews }, { count: messages }] = await Promise.all([
    supabase.from("orders").select("id, number, email, status, total_minor, created_at").order("created_at", { ascending: false }).limit(1000),
    supabase.from("reviews").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("contact_messages").select("id", { count: "exact", head: true }).gte("created_at", weekAgo),
  ]);
  const list = orders ?? [];
  const paid = list.filter((o) => ["paid", "in_production", "shipped", "delivered"].includes(o.status));
  const stats = [
    { label: a.revenue, value: formatPrice(paid.reduce((s, o) => s + o.total_minor, 0)) },
    { label: a.ordersCount, value: String(list.filter((o) => o.status !== "cancelled").length) },
    { label: a.awaiting, value: String(list.filter((o) => o.status === "awaiting_payment").length), href: "/admin/orders?status=awaiting_payment" },
    { label: a.toShip, value: String(list.filter((o) => o.status === "paid" || o.status === "in_production").length), href: "/admin/orders?status=to_ship" },
    { label: a.pendingReviews, value: String(pendingReviews ?? 0), href: "/admin/reviews" },
    { label: a.messages, value: String(messages ?? 0), href: "/admin/inbox" },
  ];
  const date = dateFormatter(locale, true);

  return (
    <div>
      <h1 className="font-display text-4xl">{a.nav.dashboard}</h1>
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">
        {stats.map((s) => {
          const body = (
            <>
              <p className="eyebrow text-charcoal/55">{s.label}</p>
              <p className="mt-3 font-display text-3xl">{s.value}</p>
            </>
          );
          return s.href ? (
            <Link key={s.label} href={s.href} className="rounded-[3px] bg-cream p-5 transition hover:bg-[#ece3d6]">
              {body}
            </Link>
          ) : (
            <div key={s.label} className="rounded-[3px] bg-cream p-5">
              {body}
            </div>
          );
        })}
      </div>

      <h2 className="mt-14 font-display text-2xl">{a.recentOrders}</h2>
      {list.length === 0 ? (
        <p className="mt-4 text-charcoal/60">{a.noOrders}</p>
      ) : (
        <ul className="mt-4 divide-y divide-charcoal/10 border-y border-charcoal/10">
          {list.slice(0, 8).map((o) => (
            <li key={o.id}>
              <Link href={`/admin/orders/${o.id}`} className="flex flex-wrap items-center justify-between gap-3 py-4 hover:text-burgundy">
                <span className="font-medium">{o.number}</span>
                <span className="text-sm text-charcoal/55">{o.email}</span>
                <span className="text-sm text-charcoal/55">{date.format(new Date(o.created_at))}</span>
                <span className={`rounded-full px-3 py-1 text-xs ${ORDER_TONE[o.status] ?? ""}`}>{t.order.statuses[o.status as keyof typeof t.order.statuses] ?? o.status}</span>
                <span>{formatPrice(o.total_minor)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
