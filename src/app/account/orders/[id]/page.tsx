import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/catalog/pricing";
import { ORDER_TONE, dateFormatter, trackingLink, type OrderRow } from "@/lib/orders";
import { getT } from "@/lib/i18n/server";
import { productName } from "@/lib/catalog/i18n";
import { iyzicoConfigured } from "@/lib/server/iyzico";
import { PayButton } from "./PayButton";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t.order.order, robots: { index: false } };
}
export const dynamic = "force-dynamic";

const STEP_INDEX: Record<string, number> = { awaiting_payment: 0, paid: 1, in_production: 2, shipped: 3, delivered: 4 };

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ placed?: string; payment?: string }>;
}) {
  const { id } = await params;
  const { placed, payment } = await searchParams;
  const { t, locale } = await getT();
  const o = t.order;
  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/account/orders/${id}`);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const { data } = await supabase.from("orders").select("*, order_items(*)").eq("id", id).maybeSingle();
  if (!data) notFound();
  const order = data as OrderRow;
  const a = order.shipping_address;
  const date = dateFormatter(locale);
  const payable = order.status === "awaiting_payment" && iyzicoConfigured();
  const step = STEP_INDEX[order.status] ?? -1;
  const reviewable = ["paid", "in_production", "shipped", "delivered"].includes(order.status);
  const track = trackingLink(order.carrier, order.tracking_url);
  const statusLabel = o.statuses[order.status as keyof typeof o.statuses] ?? order.status;

  return (
    <div className="px-5 pb-32 pt-[calc(var(--header-h)+3rem)] md:px-10">
      <div className="mx-auto max-w-4xl">
        <Link href="/account" className="link-line text-xs uppercase tracking-[0.16em] text-charcoal/55">
          {o.myAccount}
        </Link>

        {payment === "success" && order.status !== "awaiting_payment" && (
          <div className="mt-8 rounded-[3px] bg-forest px-6 py-8 text-ivory md:px-10">
            <p className="eyebrow text-champagne">{o.thanks}</p>
            <p className="mt-3 font-display text-[clamp(2rem,4vw,3rem)] leading-tight">{o.paidTitle}</p>
            <p className="mt-3 max-w-xl text-sm text-ivory/75">{o.paidText(order.points_earned ?? Math.floor(order.total_minor / 100))}</p>
          </div>
        )}
        {payment === "failed" && order.status === "awaiting_payment" && (
          <div className="mt-8 rounded-[3px] bg-burgundy px-6 py-8 text-ivory md:px-10">
            <p className="font-display text-[clamp(1.8rem,3.4vw,2.6rem)] leading-tight">{o.failedTitle}</p>
            <p className="mt-3 max-w-xl text-sm text-ivory/80">{o.failedText}</p>
            {payable && (
              <div className="mt-6">
                <PayButton orderId={order.id} tone="light" />
              </div>
            )}
          </div>
        )}
        {placed && !payment && (
          <div className="mt-8 rounded-[3px] bg-forest px-6 py-8 text-ivory md:px-10">
            <p className="eyebrow text-champagne">{o.thanks}</p>
            <p className="mt-3 font-display text-[clamp(2rem,4vw,3rem)] leading-tight">{o.saved}</p>
            <p className="mt-3 max-w-xl text-sm text-ivory/75">{payable ? o.payText : o.savedOff}</p>
            {payable && (
              <div className="mt-6">
                <PayButton orderId={order.id} tone="light" />
              </div>
            )}
          </div>
        )}

        <div className="mt-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-charcoal/55">{o.order}</p>
            <h1 className="mt-2 font-display text-4xl">{order.number}</h1>
            <p className="mt-1 text-sm text-charcoal/55">{date.format(new Date(order.created_at))}</p>
          </div>
          <span className={`rounded-full px-4 py-1.5 text-sm ${ORDER_TONE[order.status] ?? ""}`}>{statusLabel}</span>
        </div>

        {/* progress */}
        {order.status !== "cancelled" && (
          <ol className="mt-8 grid grid-cols-5 gap-2" aria-label={statusLabel}>
            {o.steps.map((label, i) => (
              <li key={label} className="text-center">
                <span className={`block h-1 rounded-full ${i <= step ? "bg-charcoal" : "bg-charcoal/12"}`} />
                <span className={`mt-2 block text-[0.7rem] uppercase tracking-[0.1em] ${i <= step ? "text-charcoal" : "text-charcoal/40"}`}>{label}</span>
              </li>
            ))}
          </ol>
        )}

        {payable && !placed && payment !== "failed" && (
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-[3px] bg-[#f6ecd9] px-6 py-5">
            <p className="max-w-md text-sm text-[#5d4517]">{o.payText}</p>
            <PayButton orderId={order.id} />
          </div>
        )}

        {/* shipping */}
        {(order.tracking_number || order.carrier) && (
          <div className="mt-8 rounded-[3px] border border-charcoal/12 px-6 py-5">
            <p className="eyebrow text-charcoal/55">{o.tracking}</p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
              <div className="text-sm">
                {order.carrier && (
                  <p>
                    <span className="text-charcoal/55">{o.carrier}:</span> {order.carrier}
                  </p>
                )}
                {order.tracking_number && (
                  <p>
                    <span className="text-charcoal/55">{o.trackingNumber}:</span> <span className="font-mono tracking-wide">{order.tracking_number}</span>
                  </p>
                )}
                {order.shipped_at && <p className="mt-1 text-xs text-charcoal/50">{o.shippedOn(date.format(new Date(order.shipped_at)))}</p>}
              </div>
              {track && (
                <a href={track} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                  {o.track}
                </a>
              )}
            </div>
          </div>
        )}

        <ul className="mt-10 divide-y divide-charcoal/10 border-y border-charcoal/10">
          {(order.order_items ?? []).map((i) => {
            const stems = (i.options?.stems as { slug: string; count: number }[] | undefined) ?? [];
            const name = i.product_slug ? productName(i.product_slug, i.name, locale) : i.name === "Custom bouquet" ? t.common.customBouquet : i.name;
            return (
              <li key={i.id} className="flex justify-between gap-6 py-5">
                <div>
                  <p className="font-medium">
                    {i.quantity} × {i.product_slug ? <Link href={`/shop/${i.product_slug}`} className="link-line">{name}</Link> : name}
                  </p>
                  {typeof i.options?.color === "string" && (
                    <p className="text-sm text-charcoal/55">
                      {o.colour}: {i.options.color as string}
                    </p>
                  )}
                  {stems.length > 0 && (
                    <p className="text-sm text-charcoal/55">
                      {stems.map((s) => `${s.count} × ${productName(s.slug, s.slug.replace(/-/g, " "), locale)}`).join(", ")} ·{" "}
                      {t.wrapping[String(i.options.wrapping) as keyof typeof t.wrapping] ?? String(i.options.wrapping)}
                    </p>
                  )}
                  {reviewable && i.product_slug && (
                    <Link href={`/shop/${i.product_slug}#reviews`} className="mt-1 inline-block text-xs uppercase tracking-[0.14em] text-burgundy link-line">
                      ★ {o.review}
                    </Link>
                  )}
                </div>
                <p>{formatPrice(i.unit_price_minor * i.quantity)}</p>
              </li>
            );
          })}
        </ul>
        <dl className="ml-auto mt-6 max-w-xs space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-charcoal/60">{t.common.subtotal}</dt>
            <dd>{formatPrice(order.subtotal_minor)}</dd>
          </div>
          {(order.discount_minor ?? 0) > 0 && (
            <div className="flex justify-between text-forest">
              <dt>{o.coupon(order.coupon_code ?? "")}</dt>
              <dd>−{formatPrice(order.discount_minor ?? 0)}</dd>
            </div>
          )}
          {(order.points_discount_minor ?? 0) > 0 && (
            <div className="flex justify-between text-forest">
              <dt>{o.pointsUsed(order.points_redeemed ?? 0)}</dt>
              <dd>−{formatPrice(order.points_discount_minor ?? 0)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-charcoal/60">{t.common.delivery}</dt>
            <dd>{order.shipping_minor ? formatPrice(order.shipping_minor) : t.common.free}</dd>
          </div>
          <div className="flex justify-between font-display text-xl">
            <dt>{t.common.total}</dt>
            <dd>{formatPrice(order.total_minor)}</dd>
          </div>
        </dl>

        <div className="mt-12 grid gap-8 sm:grid-cols-2">
          <div className="rounded-[3px] bg-cream p-6 text-sm leading-relaxed">
            <p className="eyebrow mb-3 text-charcoal/55">{o.deliverTo}</p>
            <p>{a.fullName}</p>
            <p>{a.line1}</p>
            {a.line2 && <p>{a.line2}</p>}
            <p>
              {a.district}, {a.city} {a.postalCode}
            </p>
            <p className="mt-2 text-charcoal/60">{a.phone}</p>
          </div>
          {(order.card_message || order.gift_note) && (
            <div className="rounded-[3px] bg-cream p-6 text-sm leading-relaxed">
              {order.card_message && (
                <>
                  <p className="eyebrow mb-3 text-charcoal/55">{o.cardMessage}</p>
                  <p className="font-editorial text-xl italic">“{order.card_message}”</p>
                </>
              )}
              {order.gift_note && (
                <>
                  <p className="eyebrow mb-2 mt-5 text-charcoal/55">{o.note}</p>
                  <p>{order.gift_note}</p>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
