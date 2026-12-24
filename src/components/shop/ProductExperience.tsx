"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BOUQUET_SIZES, RIBBONS, WRAPPINGS, bouquetPrice, formatPrice, FREE_SHIPPING_FROM_MINOR } from "@/lib/catalog/pricing";
import { arrangementSpecs, bouquetImageFor, colorOf, getStem, imageFor, productMaterials, specFor } from "@/lib/catalog/products";
import type { Product } from "@/lib/catalog/types";
import { cart } from "@/lib/store/cart";
import { Viewer3D } from "./Viewer3D";
import { useT } from "@/lib/i18n/client";
import { colorName, materialText, productName, productText } from "@/lib/catalog/i18n";
import { useLiveCatalog } from "@/lib/store/live";
import { Stars } from "./Reviews";
import { supabaseBrowser } from "@/lib/supabase/client";
import { WishlistButton } from "./WishlistButton";

type Format = "stem" | 5 | 9 | 15;
type View = "photo" | "bouquet" | "3d";

export function ProductExperience({ product }: { product: Product }) {
  const isStem = product.kind === "stem";
  const [color, setColor] = useState(isStem ? product.colors[0].key : "");
  const [format, setFormat] = useState<Format>(isStem ? "stem" : 9);
  const [qty, setQty] = useState(1);
  const [view, setView] = useState<View>(isStem ? "photo" : "bouquet");
  const [added, setAdded] = useState(false);
  const { t, locale } = useT();
  const pt = t.product;
  const text = productText(product, locale);
  const live = useLiveCatalog().rows[product.slug];
  const base = live?.price ?? product.priceMinor;
  const stock = live?.stock ?? null;
  const [rating, setRating] = useState<{ average: number; count: number } | null>(null);

  useEffect(() => {
    supabaseBrowser()
      .rpc("review_stats")
      .then(({ data }) => {
        const row = (data as { product_slug: string; average: number; count: number }[] | null)?.find((r) => r.product_slug === product.slug);
        if (row) setRating({ average: Number(row.average), count: row.count });
      });
  }, [product.slug]);

  const unit = isStem ? (format === "stem" ? base : bouquetPrice(base, format)) : base;
  const needed = (format === "stem" || !isStem ? 1 : format) * qty;
  const soldOut = stock === 0;
  const tooMany = stock !== null && stock > 0 && needed > stock;
  const materials = productMaterials(product);
  const edible = materials.includes("chocolate");

  const viewerContent = useMemo(() => {
    if (product.kind === "arrangement") {
      const w = WRAPPINGS.find((x) => x.key === product.wrapping) ?? WRAPPINGS[0];
      const r = RIBBONS.find((x) => x.key === product.ribbon) ?? RIBBONS[0];
      return { mode: "bouquet" as const, specs: arrangementSpecs(product), wrap: { kind: w.key, color: w.color, ribbon: r.color } };
    }
    if (format === "stem") return { mode: "stem" as const, spec: specFor(product, color) };
    const wrap = product.material === "fabric" || product.material === "glass" ? WRAPPINGS[1] : WRAPPINGS[0];
    return {
      mode: "bouquet" as const,
      specs: Array.from({ length: format }, () => specFor(product, color)),
      wrap: { kind: wrap.key, color: wrap.color, ribbon: RIBBONS[0].color },
    };
  }, [product, format, color]);

  function add() {
    if (product.kind === "arrangement") cart.add({ type: "arrangement", slug: product.slug, quantity: qty });
    else if (format === "stem") cart.add({ type: "stem", slug: product.slug, color, quantity: qty });
    else cart.add({ type: "bouquet", slug: product.slug, color, size: format, quantity: qty });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 3500);
  }

  const mainImage = view === "bouquet" ? bouquetImageFor(product) : imageFor(product, color);

  return (
    <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
      {/* ───────── media ───────── */}
      <div className="lg:sticky lg:top-[calc(var(--header-h)+1rem)] lg:self-start">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[3px] bg-[#efe8de]">
          {view === "3d" ? (
            <Viewer3D key={JSON.stringify(viewerContent).length + String(format) + color} content={viewerContent} className="h-full w-full" />
          ) : (
            <>
              <div aria-hidden className="absolute inset-x-[15%] bottom-[8%] h-[6%] rounded-[50%] bg-charcoal/10 blur-2xl" />
              <AnimatePresence mode="wait">
                <motion.div
                  key={mainImage}
                  className="absolute inset-0"
                  initial={{ opacity: 0, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45 }}
                >
                  <Image src={mainImage} alt={text.name} fill priority sizes="(min-width:1024px) 55vw, 100vw" className="object-contain p-[5%]" />
                </motion.div>
              </AnimatePresence>
            </>
          )}
        </div>
        <div className="mt-3 flex gap-2" role="tablist" aria-label={pt.views}>
          {isStem && <ViewTab active={view === "photo"} onClick={() => setView("photo")} label={pt.singleStemTab} image={imageFor(product, color)} />}
          <ViewTab active={view === "bouquet"} onClick={() => setView("bouquet")} label={pt.bouquetTab} image={bouquetImageFor(product)} />
          <button
            type="button"
            role="tab"
            aria-selected={view === "3d"}
            onClick={() => setView("3d")}
            className={`flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-[3px] border text-[0.6rem] uppercase tracking-[0.14em] transition ${
              view === "3d" ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/15 bg-cream hover:border-charcoal/40"
            }`}
          >
            <span className="font-display text-lg normal-case tracking-normal">3D</span>
            {pt.rotate}
          </button>
        </div>
      </div>

      {/* ───────── details & purchase ───────── */}
      <div>
        <p className="eyebrow text-burgundy">
          {isStem ? materialText(product.material, locale).name : `${pt.mixedBouquet} · ${materials.map((m) => materialText(m, locale).short).join(" + ")}`}
        </p>
        <h1 className="mt-4 font-display text-[clamp(2.4rem,4.4vw,4rem)] leading-[0.98]">{text.name}</h1>
        <p className="mt-3 font-editorial text-[1.45rem] italic leading-snug text-charcoal/70">{text.tagline}</p>
        {rating && (
          <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-sm text-charcoal/65">
            <Stars value={rating.average} /> {rating.average.toFixed(1)} · {t.reviews.basedOn(rating.count)}
          </a>
        )}

        <p className="mt-7 flex items-baseline gap-3">
          <span className="font-display text-3xl">{formatPrice(unit * qty)}</span>
          {qty > 1 && <span className="text-sm text-charcoal/55">{formatPrice(unit)} {pt.each}</span>}
        </p>

        {isStem && (
          <div className="mt-8">
            <p className="eyebrow mb-3 text-charcoal/60">
              {pt.colour} — <span className="text-charcoal">{colorName(colorOf(product, color), locale)}</span>
            </p>
            <div className="flex flex-wrap gap-2.5">
              {product.colors.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  title={colorName(c, locale)}
                  aria-label={colorName(c, locale)}
                  aria-pressed={color === c.key}
                  onClick={() => {
                    setColor(c.key);
                    if (view === "bouquet") setView("photo");
                  }}
                  className={`h-10 w-10 rounded-full ring-offset-2 ring-offset-ivory transition ${color === c.key ? "ring-2 ring-charcoal" : "ring-1 ring-charcoal/15 hover:ring-charcoal/50"}`}
                  style={{ background: c.accent ? `conic-gradient(${c.hex} 0 75%, ${c.accent} 75% 100%)` : c.hex }}
                />
              ))}
            </div>
          </div>
        )}

        {isStem && (
          <fieldset className="mt-8">
            <legend className="eyebrow mb-3 text-charcoal/60">{pt.howLike}</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <FormatOption active={format === "stem"} onClick={() => { setFormat("stem"); if (view === "bouquet") setView("photo"); }} title={pt.singleStem} price={formatPrice(base)} />
              {BOUQUET_SIZES.map((s) => (
                <FormatOption
                  key={s}
                  active={format === s}
                  onClick={() => {
                    setFormat(s);
                    if (view === "photo") setView("bouquet");
                  }}
                  title={pt.bouquetOf(s)}
                  price={formatPrice(bouquetPrice(base, s))}
                />
              ))}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-charcoal/55">
              {pt.bouquetNote1}{" "}
              <Link href="/customize" className="link-line text-charcoal">{pt.bouquetNote2}</Link> {pt.bouquetNote3}
            </p>
          </fieldset>
        )}

        {!isStem && (
          <div className="mt-8 rounded-[3px] bg-cream p-5">
            <p className="eyebrow mb-3 text-charcoal/60">{pt.inThis}</p>
            <ul className="space-y-2 text-sm">
              {product.stems.map((s, i) => {
                const stem = getStem(s.product);
                if (!stem) return null;
                return (
                  <li key={i} className="flex items-center justify-between gap-3">
                    <Link href={`/shop/${stem.slug}`} className="link-line flex items-center gap-2.5">
                      <span className="h-3 w-3 rounded-full" style={{ background: colorOf(stem, s.color).hex }} />
                      {s.count} × {productName(stem.slug, stem.name, locale)}
                    </Link>
                    <span className="text-charcoal/50">{colorName(colorOf(stem, s.color), locale)}</span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 text-xs text-charcoal/55">
              {pt.wrappedIn(
                t.wrapping[product.wrapping as keyof typeof t.wrapping].toLocaleLowerCase(locale),
                t.ribbon[product.ribbon as keyof typeof t.ribbon].toLocaleLowerCase(locale),
              )}
            </p>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <div className="flex items-center rounded-full border border-charcoal/20">
            <button type="button" aria-label={t.common.decrease} onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-12 w-11 text-lg">
              −
            </button>
            <span className="w-8 text-center tabular-nums" aria-live="polite">
              {qty}
            </span>
            <button type="button" aria-label={t.common.increase} onClick={() => setQty((q) => Math.min(20, q + 1))} className="h-12 w-11 text-lg">
              +
            </button>
          </div>
          <button type="button" onClick={add} disabled={soldOut || tooMany} className="btn btn-solid flex-1 justify-center py-4 disabled:opacity-40">
            {soldOut ? pt.soldOut : added ? pt.added : pt.addToBag}
          </button>
          <WishlistButton slug={product.slug} label className="h-12 rounded-full border border-charcoal/20 px-5 hover:border-charcoal" />
        </div>
        <AnimatePresence>
          {added && (
            <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 text-sm">
              <Link href="/cart" className="link-line">
                {pt.viewBag}
              </Link>
            </motion.p>
          )}
        </AnimatePresence>

        {tooMany && stock !== null && <p className="mt-3 text-sm text-burgundy">{pt.notEnough(stock)}</p>}
        {!soldOut && !tooMany && stock !== null && stock <= 5 && <p className="mt-3 text-sm text-burgundy">{t.shop.fewLeft(stock)}</p>}
        <ul className="mt-8 grid gap-3 border-y border-charcoal/10 py-6 text-sm text-charcoal/75 sm:grid-cols-2">
          <li>✦ {pt.handmade(product.productionDays)}</li>
          <li>✦ {pt.freeDelivery(formatPrice(FREE_SHIPPING_FROM_MINOR))}</li>
          <li>✦ {pt.giftNote}</li>
          <li>✦ {edible ? pt.edibleLine : pt.keepsakeLine}</li>
        </ul>

        <div className="mt-2 divide-y divide-charcoal/10">
          <Detail title={pt.about} open>
            <p>{text.description}</p>
          </Detail>
          <Detail title={pt.materials}>
            {materials.map((m) => (
              <p key={m} className="mb-3">
                <strong className="font-medium">{materialText(m, locale).name}.</strong> {materialText(m, locale).care}
              </p>
            ))}
          </Detail>
          <Detail title={pt.dimensions}>
            <p>{pt.dimensionsText(product.heightCm, isStem ? product.headCm : undefined)}</p>
          </Detail>
          <Detail title={pt.deliveryReturns}>
            <p>{pt.deliveryText}</p>
          </Detail>
        </div>
      </div>
    </div>
  );
}

function ViewTab({ active, onClick, label, image }: { active: boolean; onClick: () => void; label: string; image: string }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      aria-label={label}
      onClick={onClick}
      className={`relative h-20 w-20 overflow-hidden rounded-[3px] border bg-[#efe8de] transition ${active ? "border-charcoal" : "border-transparent hover:border-charcoal/30"}`}
    >
      <Image src={image} alt="" fill sizes="80px" className="object-contain p-1.5" />
    </button>
  );
}

function FormatOption({ active, onClick, title, price }: { active: boolean; onClick: () => void; title: string; price: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-[3px] border px-3 py-3 text-left transition ${active ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/15 hover:border-charcoal/50"}`}
    >
      <span className="block text-[0.8rem] font-medium">{title}</span>
      <span className={`mt-0.5 block text-xs ${active ? "text-ivory/70" : "text-charcoal/55"}`}>{price}</span>
    </button>
  );
}

function Detail({ title, children, open = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details className="group py-5" open={open}>
      <summary className="flex cursor-pointer list-none items-center justify-between font-display text-xl">
        {title}
        <span className="text-xl transition-transform duration-300 group-open:rotate-45" aria-hidden>
          +
        </span>
      </summary>
      <div className="mt-3 text-[0.95rem] leading-relaxed text-charcoal/70">{children}</div>
    </details>
  );
}
