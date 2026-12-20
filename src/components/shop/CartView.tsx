"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { MATERIAL_BY_ID } from "@/lib/catalog/materials";
import { RIBBONS, WRAPPINGS, FREE_SHIPPING_FROM_MINOR, formatPrice } from "@/lib/catalog/pricing";
import { PRODUCT_BY_SLUG, bouquetImageFor, colorOf, getStem, imageFor } from "@/lib/catalog/products";
import { cart, cartSpecs, ribbonColor, stemCount, tieFee, totals, unitPrice, useCart, wrappingInfo, type CartItem } from "@/lib/store/cart";
import { useUser } from "@/lib/store/auth";
import { Viewer3D } from "./Viewer3D";
import { AiBouquetPhoto } from "./AiBouquetPhoto";

export function CartView() {
  const state = useCart();
  const user = useUser();
  const t = totals(state);
  const specs = useMemo(() => cartSpecs(state.items), [state.items]);
  const totalStems = state.items.reduce((n, i) => n + stemCount(i), 0);
  const looseStems = state.items.filter((i) => i.type === "stem").reduce((n, i) => n + i.quantity, 0);
  const fee = tieFee(state);
  const [previewWrap, setPreviewWrap] = useState(true);

  if (state.items.length === 0) {
    return (
      <div className="mx-auto max-w-[1600px] px-5 pb-32 md:px-10">
        <div className="flex flex-col items-start gap-6 rounded-[3px] bg-cream px-8 py-20 md:px-14">
          <p className="font-display text-[clamp(2rem,4vw,3.4rem)] leading-none">Your bag is empty.</p>
          <p className="max-w-md text-charcoal/65">Add a few stems or a ready bouquet — we’ll show you how they look together as one bouquet.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/shop" className="btn btn-solid">
              Explore the shop <span className="btn-arrow">→</span>
            </Link>
            <Link href="/customize" className="btn btn-ghost">
              Open the bouquet studio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const wrap = state.tie.enabled || previewWrap ? wrappingInfo(state.tie.wrapping) : null;

  return (
    <div className="mx-auto grid max-w-[1600px] gap-12 px-5 pb-32 md:px-10 lg:grid-cols-[1.1fr_1fr]">
      <div>
        {/* bouquet preview */}
        <section aria-labelledby="preview-title" className="overflow-hidden rounded-[3px] bg-[#efe8de]">
          <div className="flex flex-wrap items-end justify-between gap-3 px-6 pt-6">
            <div>
              <p className="eyebrow text-burgundy">Your bouquet preview</p>
              <h2 id="preview-title" className="mt-2 font-display text-2xl">
                Everything in your bag, together
              </h2>
              <p className="mt-1 text-sm text-charcoal/60">
                {totalStems} {totalStems === 1 ? "flower" : "flowers"}
                {totalStems > 40 && " · showing the first 40"}
              </p>
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-xs uppercase tracking-[0.14em] text-charcoal/70">
              <input type="checkbox" checked={previewWrap} onChange={(e) => setPreviewWrap(e.target.checked)} className="accent-[#252321]" />
              Show wrapping
            </label>
          </div>
          <Viewer3D
            content={{
              mode: "bouquet",
              specs,
              wrap: wrap ? { kind: wrap.key, color: wrap.color, ribbon: ribbonColor(state.tie.ribbon) } : { kind: "none", color: "#000", ribbon: "#000" },
            }}
            className="aspect-[5/4] w-full"
          />
        </section>
        <AiBouquetPhoto specs={specs} signedIn={Boolean(user)} wrapping={wrap?.name ?? "no wrapping"} />

        {/* items */}
        <ul className="mt-10 divide-y divide-charcoal/10 border-y border-charcoal/10">
          {state.items.map((item) => (
            <CartLine key={item.id} item={item} />
          ))}
        </ul>
      </div>

      {/* summary */}
      <aside className="lg:sticky lg:top-[calc(var(--header-h)+1rem)] lg:self-start">
        <div className="rounded-[3px] bg-cream p-6 md:p-8">
          {looseStems > 0 && (
            <div className="mb-7 rounded-[3px] bg-ivory p-5">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={state.tie.enabled}
                  onChange={(e) => cart.setTie({ enabled: e.target.checked })}
                  disabled={looseStems < 3}
                  className="mt-1 accent-[#252321]"
                />
                <span>
                  <span className="block font-medium">Hand-tie my single stems into one bouquet</span>
                  <span className="mt-1 block text-sm text-charcoal/60">
                    {looseStems < 3
                      ? "Add at least 3 single stems to have them tied together."
                      : `${looseStems} single stems will be arranged, wrapped and tied — just like the preview.`}
                  </span>
                </span>
              </label>
              {state.tie.enabled && looseStems >= 3 && (
                <div className="mt-5 space-y-4 pl-7">
                  <div>
                    <p className="eyebrow mb-2 text-charcoal/55">Wrapping</p>
                    <div className="flex flex-wrap gap-2">
                      {WRAPPINGS.map((w) => (
                        <button
                          key={w.key}
                          type="button"
                          aria-pressed={state.tie.wrapping === w.key}
                          onClick={() => cart.setTie({ wrapping: w.key })}
                          className={`rounded-full border px-3 py-1.5 text-xs transition ${state.tie.wrapping === w.key ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/20 hover:border-charcoal/50"}`}
                        >
                          {w.name} · {formatPrice(w.priceMinor)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="eyebrow mb-2 text-charcoal/55">Ribbon</p>
                    <div className="flex gap-2">
                      {RIBBONS.map((r) => (
                        <button
                          key={r.key}
                          type="button"
                          title={r.name}
                          aria-label={r.name}
                          aria-pressed={state.tie.ribbon === r.key}
                          onClick={() => cart.setTie({ ribbon: r.key })}
                          className={`h-7 w-7 rounded-full ring-offset-2 ring-offset-ivory ${state.tie.ribbon === r.key ? "ring-2 ring-charcoal" : "ring-1 ring-charcoal/15"}`}
                          style={{ background: r.color }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          <h2 className="font-display text-2xl">Summary</h2>
          <dl className="mt-5 space-y-3 text-sm">
            <Row label={`Items (${t.count})`} value={formatPrice(t.subtotal - fee)} />
            {fee > 0 && <Row label="Hand-tying & wrapping" value={formatPrice(fee)} />}
            <Row label="Delivery" value={t.shipping === 0 ? "Free" : formatPrice(t.shipping)} />
            {t.shipping > 0 && (
              <p className="text-xs text-charcoal/55">Add {formatPrice(FREE_SHIPPING_FROM_MINOR - t.subtotal)} more for free delivery.</p>
            )}
            <div className="hairline my-4 text-charcoal" />
            <Row label="Total" value={formatPrice(t.total)} strong />
          </dl>
          <Link href="/checkout" className="btn btn-solid mt-7 w-full justify-center py-4">
            {user ? "Continue to checkout" : "Sign in & check out"} <span className="btn-arrow">→</span>
          </Link>
          <p className="mt-4 text-center text-xs leading-relaxed text-charcoal/55">
            Prices are confirmed on our server when you place the order.
          </p>
        </div>
      </aside>
    </div>
  );
}

function Row({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between ${strong ? "font-display text-xl" : ""}`}>
      <dt className={strong ? "" : "text-charcoal/65"}>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function describe(item: CartItem) {
  if (item.type === "custom") {
    const stems = item.stems.map((s) => `${s.count} × ${getStem(s.slug)?.name ?? s.slug}`).join(", ");
    return { title: "Custom bouquet", sub: `${stems} · ${wrappingInfo(item.wrapping).name}`, href: "/customize", image: null as string | null };
  }
  const p = PRODUCT_BY_SLUG[item.slug];
  if (!p) return { title: item.slug, sub: "", href: "/shop", image: null };
  if (item.type === "arrangement") return { title: p.name, sub: "Ready mixed bouquet", href: `/shop/${p.slug}`, image: bouquetImageFor(p) };
  const stem = getStem(item.slug)!;
  const col = colorOf(stem, item.color);
  return {
    title: p.name,
    sub: `${MATERIAL_BY_ID[stem.material].short} · ${col.name} · ${item.type === "stem" ? "single stem" : `bouquet of ${item.size}`}`,
    href: `/shop/${p.slug}`,
    image: item.type === "stem" ? imageFor(p, item.color) : bouquetImageFor(p),
  };
}

function CartLine({ item }: { item: CartItem }) {
  const d = describe(item);
  return (
    <li className="flex gap-5 py-6">
      <Link href={d.href} className="relative h-28 w-24 shrink-0 overflow-hidden rounded-[3px] bg-[#efe8de]">
        {d.image ? (
          <Image src={d.image} alt="" fill sizes="96px" className="object-contain p-1.5" />
        ) : (
          <span className="flex h-full items-center justify-center font-editorial text-2xl italic text-burgundy">F</span>
        )}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex justify-between gap-4">
          <div className="min-w-0">
            <Link href={d.href} className="font-display text-xl leading-tight hover:text-burgundy">
              {d.title}
            </Link>
            <p className="mt-1 text-sm text-charcoal/60">{d.sub}</p>
          </div>
          <p className="shrink-0 text-right">{formatPrice(unitPrice(item) * item.quantity)}</p>
        </div>
        <div className="mt-auto flex items-center justify-between pt-4">
          <div className="flex items-center rounded-full border border-charcoal/15 text-sm">
            <button type="button" aria-label="Decrease quantity" onClick={() => (item.quantity > 1 ? cart.setQuantity(item.id, item.quantity - 1) : cart.remove(item.id))} className="h-9 w-9">
              −
            </button>
            <span className="w-6 text-center tabular-nums">{item.quantity}</span>
            <button type="button" aria-label="Increase quantity" onClick={() => cart.setQuantity(item.id, item.quantity + 1)} className="h-9 w-9">
              +
            </button>
          </div>
          <button type="button" onClick={() => cart.remove(item.id)} className="link-line text-xs uppercase tracking-[0.16em] text-charcoal/60">
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
