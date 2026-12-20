import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/catalog/pricing";
import { ORDER_STATUS, dateFmt, type OrderRow } from "@/lib/orders";

export const metadata: Metadata = { title: "Order", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ placed?: string }> }) {
  const { id } = await params;
  const { placed } = await searchParams;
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
  const status = ORDER_STATUS[order.status];

  return (
    <div className="px-5 pb-32 pt-[calc(var(--header-h)+3rem)] md:px-10">
      <div className="mx-auto max-w-4xl">
        <Link href="/account" className="link-line text-xs uppercase tracking-[0.16em] text-charcoal/55">
          ← My account
        </Link>
        {placed && (
          <div className="mt-8 rounded-[3px] bg-forest px-6 py-8 text-ivory md:px-10">
            <p className="eyebrow text-champagne">Thank you</p>
            <p className="mt-3 font-display text-[clamp(2rem,4vw,3rem)] leading-tight">Your order is saved.</p>
            <p className="mt-3 max-w-xl text-sm text-ivory/75">
              Online payment isn’t connected yet, so nothing has been charged. We’ll contact you to confirm payment, then our artisans begin.
            </p>
          </div>
        )}
        <div className="mt-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-charcoal/55">Order</p>
            <h1 className="mt-2 font-display text-4xl">{order.number}</h1>
            <p className="mt-1 text-sm text-charcoal/55">{dateFmt.format(new Date(order.created_at))}</p>
          </div>
          <span className={`rounded-full px-4 py-1.5 text-sm ${status?.tone ?? ""}`}>{status?.label ?? order.status}</span>
        </div>

        <ul className="mt-10 divide-y divide-charcoal/10 border-y border-charcoal/10">
          {(order.order_items ?? []).map((i) => {
            const stems = (i.options?.stems as { slug: string; count: number }[] | undefined) ?? [];
            return (
              <li key={i.id} className="flex justify-between gap-6 py-5">
                <div>
                  <p className="font-medium">
                    {i.quantity} × {i.product_slug ? <Link href={`/shop/${i.product_slug}`} className="link-line">{i.name}</Link> : i.name}
                  </p>
                  {typeof i.options?.color === "string" && <p className="text-sm text-charcoal/55">Colour: {i.options.color as string}</p>}
                  {stems.length > 0 && (
                    <p className="text-sm text-charcoal/55">
                      {stems.map((s) => `${s.count} × ${s.slug.replace(/-/g, " ")}`).join(", ")} · {String(i.options.wrapping)} wrapping
                    </p>
                  )}
                </div>
                <p>{formatPrice(i.unit_price_minor * i.quantity)}</p>
              </li>
            );
          })}
        </ul>
        <dl className="ml-auto mt-6 max-w-xs space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-charcoal/60">Subtotal</dt>
            <dd>{formatPrice(order.subtotal_minor)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-charcoal/60">Delivery</dt>
            <dd>{order.shipping_minor ? formatPrice(order.shipping_minor) : "Free"}</dd>
          </div>
          <div className="flex justify-between font-display text-xl">
            <dt>Total</dt>
            <dd>{formatPrice(order.total_minor)}</dd>
          </div>
        </dl>

        <div className="mt-12 grid gap-8 sm:grid-cols-2">
          <div className="rounded-[3px] bg-cream p-6 text-sm leading-relaxed">
            <p className="eyebrow mb-3 text-charcoal/55">Delivery to</p>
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
                  <p className="eyebrow mb-3 text-charcoal/55">Card message</p>
                  <p className="font-editorial text-xl italic">“{order.card_message}”</p>
                </>
              )}
              {order.gift_note && (
                <>
                  <p className="eyebrow mb-2 mt-5 text-charcoal/55">Note</p>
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
