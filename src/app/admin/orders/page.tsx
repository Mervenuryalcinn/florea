import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import { getT } from "@/lib/i18n/server";
import { formatPrice } from "@/lib/catalog/pricing";
import { ORDER_STATUSES, ORDER_TONE, dateFormatter } from "@/lib/orders";

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { status, q } = await searchParams;
  const { t, locale } = await getT();
  const a = t.admin;
  const supabase = await supabaseServer();

  let query = supabase.from("orders").select("id, number, email, status, total_minor, created_at, shipping_address").order("created_at", { ascending: false }).limit(200);
  if (status === "to_ship") query = query.in("status", ["paid", "in_production"]);
  else if (status && (ORDER_STATUSES as readonly string[]).includes(status)) query = query.eq("status", status);
  const term = (q ?? "").replace(/[^\p{L}\p{N}@._+-]/gu, "").slice(0, 60);
  if (term) query = query.or(`number.ilike.%${term}%,email.ilike.%${term}%`);
  const { data: orders } = await query;
  const date = dateFormatter(locale, true);

  const tabs = [{ key: "", label: a.all }, { key: "to_ship", label: a.toShip }, ...ORDER_STATUSES.map((s) => ({ key: s, label: t.order.statuses[s] }))];

  return (
    <div>
      <h1 className="font-display text-4xl">{a.nav.orders}</h1>
      <div className="mt-6 flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = (status ?? "") === tab.key;
          const params = new URLSearchParams({ ...(tab.key ? { status: tab.key } : {}), ...(term ? { q: term } : {}) });
          return (
            <Link
              key={tab.key || "all"}
              href={`/admin/orders${params.size ? `?${params}` : ""}`}
              className={`rounded-full border px-3.5 py-1.5 text-xs uppercase tracking-[0.12em] ${active ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/20 hover:border-charcoal/50"}`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
      <form className="mt-5 flex max-w-lg gap-2" action="/admin/orders">
        {status && <input type="hidden" name="status" value={status} />}
        <input
          name="q"
          defaultValue={term}
          placeholder={a.search}
          aria-label={a.search}
          className="min-w-0 flex-1 rounded-[3px] border border-charcoal/20 bg-ivory px-4 py-2.5 text-sm focus:border-charcoal focus:outline-none"
        />
        <button className="btn btn-ghost px-5 py-2.5">→</button>
      </form>

      {!orders || orders.length === 0 ? (
        <p className="mt-10 text-charcoal/60">{a.noOrders}</p>
      ) : (
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="eyebrow text-charcoal/50">
              <tr className="border-b border-charcoal/10">
                <th className="py-3 font-normal">{a.number}</th>
                <th className="py-3 font-normal">{a.date}</th>
                <th className="py-3 font-normal">{a.customer}</th>
                <th className="py-3 font-normal">{a.status}</th>
                <th className="py-3 text-right font-normal">{a.total}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal/10">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-cream/60">
                  <td className="py-3.5">
                    <Link href={`/admin/orders/${o.id}`} className="link-line font-medium">
                      {o.number}
                    </Link>
                  </td>
                  <td className="py-3.5 text-charcoal/60">{date.format(new Date(o.created_at))}</td>
                  <td className="py-3.5">
                    <span className="block">{(o.shipping_address as Record<string, string>)?.fullName}</span>
                    <span className="text-xs text-charcoal/50">{o.email}</span>
                  </td>
                  <td className="py-3.5">
                    <span className={`rounded-full px-3 py-1 text-xs ${ORDER_TONE[o.status] ?? ""}`}>{t.order.statuses[o.status as keyof typeof t.order.statuses] ?? o.status}</span>
                  </td>
                  <td className="py-3.5 text-right">{formatPrice(o.total_minor)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
