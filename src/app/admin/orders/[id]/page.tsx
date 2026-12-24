import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { getT } from "@/lib/i18n/server";
import { formatPrice } from "@/lib/catalog/pricing";
import { ORDER_TONE, dateFormatter, type OrderRow } from "@/lib/orders";
import { OrderAdminForm } from "./OrderAdminForm";

export default async function AdminOrder({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { t, locale } = await getT();
  const a = t.admin;
  const supabase = await supabaseServer();
  const { data } = await supabase.from("orders").select("*, order_items(*)").eq("id", id).maybeSingle();
  if (!data) notFound();
  const o = data as OrderRow;
  const addr = o.shipping_address;
  const date = dateFormatter(locale, true);

  return (
    <div>
      <Link href="/admin/orders" className="link-line text-xs uppercase tracking-[0.16em] text-charcoal/55">
        ← {a.nav.orders}
      </Link>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">{o.number}</h1>
          <p className="mt-1 text-sm text-charcoal/55">
            {date.format(new Date(o.created_at))} · {o.email} · {o.locale?.toUpperCase()}
          </p>
        </div>
        <span className={`rounded-full px-4 py-1.5 text-sm ${ORDER_TONE[o.status] ?? ""}`}>{t.order.statuses[o.status as keyof typeof t.order.statuses] ?? o.status}</span>
      </div>

      <div className="mt-10 grid gap-10 xl:grid-cols-[1.3fr_1fr]">
        <div className="space-y-8">
          <section>
            <h2 className="eyebrow text-charcoal/55">{a.items}</h2>
            <ul className="mt-3 divide-y divide-charcoal/10 border-y border-charcoal/10 text-sm">
              {(o.order_items ?? []).map((i) => {
                const opts = i.options ?? {};
                const stems = (opts.stems as { slug: string; color: string; count: number }[] | undefined) ?? [];
                const extra = [opts.format, opts.size && `× ${opts.size}`, opts.color, opts.wrapping, opts.ribbon].filter(Boolean).join(" · ");
                return (
                  <li key={i.id} className="flex justify-between gap-6 py-4">
                    <div>
                      <p className="font-medium">
                        {i.quantity} × {i.name}
                      </p>
                      {extra && <p className="text-charcoal/55">{extra}</p>}
                      {stems.length > 0 && <p className="text-charcoal/55">{stems.map((s) => `${s.count} × ${s.slug} (${s.color})`).join(", ")}</p>}
                    </div>
                    <p>{formatPrice(i.unit_price_minor * i.quantity)}</p>
                  </li>
                );
              })}
            </ul>
            <dl className="ml-auto mt-4 max-w-xs space-y-1.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-charcoal/60">{t.common.subtotal}</dt>
                <dd>{formatPrice(o.subtotal_minor)}</dd>
              </div>
              {(o.discount_minor ?? 0) > 0 && (
                <div className="flex justify-between">
                  <dt className="text-charcoal/60">{t.order.coupon(o.coupon_code ?? "")}</dt>
                  <dd>−{formatPrice(o.discount_minor ?? 0)}</dd>
                </div>
              )}
              {(o.points_discount_minor ?? 0) > 0 && (
                <div className="flex justify-between">
                  <dt className="text-charcoal/60">{t.order.pointsUsed(o.points_redeemed ?? 0)}</dt>
                  <dd>−{formatPrice(o.points_discount_minor ?? 0)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-charcoal/60">{t.common.delivery}</dt>
                <dd>{o.shipping_minor ? formatPrice(o.shipping_minor) : t.common.free}</dd>
              </div>
              <div className="flex justify-between font-display text-xl">
                <dt>{t.common.total}</dt>
                <dd>{formatPrice(o.total_minor)}</dd>
              </div>
            </dl>
          </section>

          <section className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[3px] bg-cream p-5 text-sm leading-relaxed">
              <p className="eyebrow mb-2 text-charcoal/55">{t.order.deliverTo}</p>
              <p>{addr.fullName}</p>
              <p>{addr.line1}</p>
              {addr.line2 && <p>{addr.line2}</p>}
              <p>
                {addr.district}, {addr.city} {addr.postalCode}
              </p>
              <p className="mt-2">{addr.phone}</p>
            </div>
            <div className="rounded-[3px] bg-cream p-5 text-sm leading-relaxed">
              <p className="eyebrow mb-2 text-charcoal/55">{a.payment}</p>
              <p>{o.paid_at ? a.paidAt(date.format(new Date(o.paid_at))) : a.unpaid}</p>
              {o.payment_provider && (
                <p className="text-charcoal/55">
                  {o.payment_provider}
                  {o.payment_reference && ` · ${o.payment_reference}`}
                </p>
              )}
              {o.card_message && (
                <>
                  <p className="eyebrow mb-1 mt-4 text-charcoal/55">{t.order.cardMessage}</p>
                  <p className="font-editorial text-lg italic">“{o.card_message}”</p>
                </>
              )}
              {o.gift_note && (
                <>
                  <p className="eyebrow mb-1 mt-4 text-charcoal/55">{t.order.note}</p>
                  <p>{o.gift_note}</p>
                </>
              )}
            </div>
          </section>
        </div>

        <section className="rounded-[3px] border border-charcoal/12 p-6 xl:self-start">
          <h2 className="font-display text-2xl">{a.shipping}</h2>
          <OrderAdminForm
            id={o.id}
            status={o.status}
            carrier={o.carrier ?? ""}
            tracking={o.tracking_number ?? ""}
            trackingUrl={o.tracking_url ?? ""}
          />
        </section>
      </div>
    </div>
  );
}
