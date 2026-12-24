"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useT } from "@/lib/i18n/client";
import type { Dict } from "@/lib/i18n/dict";
import type { Locale } from "@/lib/i18n/config";
import { colorName, materialText, productName } from "@/lib/catalog/i18n";
import { RIBBONS, WRAPPINGS, FREE_SHIPPING_FROM_MINOR, formatPrice } from "@/lib/catalog/pricing";
import { PRODUCT_BY_SLUG, bouquetImageFor, colorOf, getStem, imageFor } from "@/lib/catalog/products";
import { cart, cartSpecs, ribbonColor, stemCount, tieFee, totals, unitPrice, useCart, wrappingInfo, type CartItem } from "@/lib/store/cart";
import { useUser } from "@/lib/store/auth";
import { Viewer3D } from "./Viewer3D";
import { AiBouquetPhoto } from "./AiBouquetPhoto";

export function CartView() {
  const state = useCart();
  const user = useUser();
  const { t: d } = useT();
  const c = d.cart;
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
          <p className="font-display text-[clamp(2rem,4vw,3.4rem)] leading-none">{c.emptyTitle}</p>
          <p className="max-w-md text-charcoal/65">{c.emptyText}</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/shop" className="btn btn-solid">
              {d.common.exploreShop} <span className="btn-arrow">→</span>
            </Link>
            <Link href="/customize" className="btn btn-ghost">
              {c.openStudio}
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
              <p className="eyebrow text-burgundy">{c.previewEyebrow}</p>
              <h2 id="preview-title" className="mt-2 font-display text-2xl">
                {c.previewTitle}
              </h2>
              <p className="mt-1 text-sm text-charcoal/60">
                {totalStems} {d.common.flowers(totalStems)}
                {totalStems > 40 && c.showingFirst}
              </p>
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-xs uppercase tracking-[0.14em] text-charcoal/70">
              <input type="checkbox" checked={previewWrap} onChange={(e) => setPreviewWrap(e.target.checked)} className="accent-[#252321]" />
              {c.showWrapping}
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
                  <span className="block font-medium">{c.tie}</span>
                  <span className="mt-1 block text-sm text-charcoal/60">
                    {looseStems < 3 ? c.tieMin : c.tieText(looseStems)}
                  </span>
                </span>
              </label>
              {state.tie.enabled && looseStems >= 3 && (
                <div className="mt-5 space-y-4 pl-7">
                  <div>
                    <p className="eyebrow mb-2 text-charcoal/55">{c.wrapping}</p>
                    <div className="flex flex-wrap gap-2">
                      {WRAPPINGS.map((w) => (
                        <button
                          key={w.key}
                          type="button"
                          aria-pressed={state.tie.wrapping === w.key}
                          onClick={() => cart.setTie({ wrapping: w.key })}
                          className={`rounded-full border px-3 py-1.5 text-xs transition ${state.tie.wrapping === w.key ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/20 hover:border-charcoal/50"}`}
                        >
                          {d.wrapping[w.key as keyof Dict["wrapping"]]} · {formatPrice(w.priceMinor)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="eyebrow mb-2 text-charcoal/55">{c.ribbon}</p>
                    <div className="flex gap-2">
                      {RIBBONS.map((r) => (
                        <button
                          key={r.key}
                          type="button"
                          title={d.ribbon[r.key as keyof Dict["ribbon"]]}
                          aria-label={d.ribbon[r.key as keyof Dict["ribbon"]]}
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

          <h2 className="font-display text-2xl">{c.summary}</h2>
          <dl className="mt-5 space-y-3 text-sm">
            <Row label={c.items(t.count)} value={formatPrice(t.subtotal - fee)} />
            {fee > 0 && <Row label={c.tieFee} value={formatPrice(fee)} />}
            <Row label={d.common.delivery} value={t.shipping === 0 ? d.common.free : formatPrice(t.shipping)} />
            {t.shipping > 0 && (
              <p className="text-xs text-charcoal/55">{c.addForFree(formatPrice(FREE_SHIPPING_FROM_MINOR - t.subtotal))}</p>
            )}
            <div className="hairline my-4 text-charcoal" />
            <Row label={d.common.total} value={formatPrice(t.total)} strong />
          </dl>
          <Link href="/checkout" className="btn btn-solid mt-7 w-full justify-center py-4">
            {user ? c.checkout : c.signInCheckout} <span className="btn-arrow">→</span>
          </Link>
          <p className="mt-4 text-center text-xs leading-relaxed text-charcoal/55">
            {c.confirmed}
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

function describe(item: CartItem, d: Dict, locale: Locale) {
  if (item.type === "custom") {
    const stems = item.stems.map((s) => `${s.count} × ${productName(s.slug, getStem(s.slug)?.name ?? s.slug, locale)}`).join(", ");
    return { title: d.common.customBouquet, sub: `${stems} · ${d.wrapping[item.wrapping as keyof Dict["wrapping"]]}`, href: "/customize", image: null as string | null };
  }
  const p = PRODUCT_BY_SLUG[item.slug];
  if (!p) return { title: item.slug, sub: "", href: "/shop", image: null };
  const name = productName(p.slug, p.name, locale);
  if (item.type === "arrangement") return { title: name, sub: d.cart.readyMixed, href: `/shop/${p.slug}`, image: bouquetImageFor(p) };
  const stem = getStem(item.slug)!;
  const col = colorOf(stem, item.color);
  return {
    title: name,
    sub: `${materialText(stem.material, locale).short} · ${colorName(col, locale)} · ${item.type === "stem" ? d.common.singleStem : d.common.bouquetOf(item.size)}`,
    href: `/shop/${p.slug}`,
    image: item.type === "stem" ? imageFor(p, item.color) : bouquetImageFor(p),
  };
}

function CartLine({ item }: { item: CartItem }) {
  const { t, locale } = useT();
  const d = describe(item, t, locale);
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
            <button type="button" aria-label={t.common.decrease} onClick={() => (item.quantity > 1 ? cart.setQuantity(item.id, item.quantity - 1) : cart.remove(item.id))} className="h-9 w-9">
              −
            </button>
            <span className="w-6 text-center tabular-nums">{item.quantity}</span>
            <button type="button" aria-label={t.common.increase} onClick={() => cart.setQuantity(item.id, item.quantity + 1)} className="h-9 w-9">
              +
            </button>
          </div>
          <button type="button" onClick={() => cart.remove(item.id)} className="link-line text-xs uppercase tracking-[0.16em] text-charcoal/60">
            {t.common.remove}
          </button>
        </div>
      </div>
    </li>
  );
}
