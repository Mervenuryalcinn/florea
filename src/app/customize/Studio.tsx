"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MATERIALS } from "@/lib/catalog/materials";
import { CUSTOM_MAX_STEMS, CUSTOM_MIN_STEMS, RIBBONS, WRAPPINGS, formatPrice, type RibbonKey, type WrappingKey } from "@/lib/catalog/pricing";
import { STEM_PRODUCTS, colorOf, getStem, imageFor, specFor } from "@/lib/catalog/products";
import { cart, type CustomStem } from "@/lib/store/cart";
import { Viewer3D } from "@/components/shop/Viewer3D";
import { useT } from "@/lib/i18n/client";
import { colorName, materialText, productName } from "@/lib/catalog/i18n";
import { livePrice, useLiveCatalog } from "@/lib/store/live";

type Design = { stems: CustomStem[]; wrapping: WrappingKey; ribbon: RibbonKey };

const STARTER: Design = {
  stems: [
    { slug: "silk-garden-rose", color: "blush", count: 3 },
    { slug: "merino-bloom", color: "ivory", count: 2 },
    { slug: "satin-tulip", color: "peach", count: 2 },
  ],
  wrapping: "silk",
  ribbon: "champagne",
};

function encode(d: Design) {
  return btoa(encodeURIComponent(JSON.stringify(d)));
}
function decode(s: string): Design | null {
  try {
    const d = JSON.parse(decodeURIComponent(atob(s))) as Design;
    if (!Array.isArray(d.stems)) return null;
    const stems = d.stems
      .filter((x) => getStem(x.slug) && Number.isInteger(x.count) && x.count > 0)
      .map((x) => ({ slug: x.slug, color: colorOf(getStem(x.slug)!, x.color).key, count: Math.min(25, x.count) }));
    return {
      stems,
      wrapping: WRAPPINGS.some((w) => w.key === d.wrapping) ? d.wrapping : "kraft",
      ribbon: RIBBONS.some((r) => r.key === d.ribbon) ? d.ribbon : "champagne",
    };
  } catch {
    return null;
  }
}

export function BouquetStudio() {
  const { t, locale } = useT();
  const st = t.studio;
  const live = useLiveCatalog();
  const [design, setDesign] = useState<Design>(STARTER);
  const [inBag, setInBag] = useState(false);
  const [material, setMaterial] = useState<string>("all");
  const [message, setMessage] = useState<string | null>(null);

  // Load a shared design (?d=…) or the last saved one.
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("d");
    const saved = fromUrl ?? window.localStorage.getItem("florea-design-v1");
    const d = saved ? decode(saved) : null;
    if (d && d.stems.length) setDesign(d);
  }, []);

  const total = design.stems.reduce((n, s) => n + s.count, 0);
  const price =
    design.stems.reduce((sum, s) => sum + livePrice(s.slug, getStem(s.slug)?.priceMinor ?? 0) * s.count, 0) +
    (WRAPPINGS.find((w) => w.key === design.wrapping)?.priceMinor ?? 0);
  const specs = useMemo(
    () => design.stems.flatMap((s) => Array.from({ length: s.count }, () => specFor(getStem(s.slug)!, s.color))),
    [design.stems],
  );
  const wrap = WRAPPINGS.find((w) => w.key === design.wrapping)!;
  const ribbon = RIBBONS.find((r) => r.key === design.ribbon)!;

  function change(slug: string, color: string, delta: number) {
    setDesign((d) => {
      const existing = d.stems.find((s) => s.slug === slug && s.color === color);
      const current = d.stems.reduce((n, s) => n + s.count, 0);
      if (delta > 0 && current >= CUSTOM_MAX_STEMS) return d;
      let stems = existing
        ? d.stems.map((s) => (s === existing ? { ...s, count: Math.min(25, s.count + delta) } : s))
        : delta > 0
          ? [...d.stems, { slug, color, count: delta }]
          : d.stems;
      stems = stems.filter((s) => s.count > 0);
      return { ...d, stems };
    });
  }

  const visible = STEM_PRODUCTS.filter((p) => (material === "all" || p.material === material) && live.rows[p.slug]?.active !== false);
  const valid = total >= CUSTOM_MIN_STEMS && total <= CUSTOM_MAX_STEMS;

  return (
    <div className="mx-auto grid max-w-[1600px] gap-10 px-5 pb-32 md:px-10 lg:grid-cols-[1.15fr_1fr]">
      {/* live preview */}
      <div className="lg:sticky lg:top-[calc(var(--header-h)+1rem)] lg:self-start">
        <div className="overflow-hidden rounded-[3px] bg-[#efe8de]">
          {specs.length ? (
            <Viewer3D content={{ mode: "bouquet", specs, wrap: { kind: wrap.key, color: wrap.color, ribbon: ribbon.color } }} className="aspect-square w-full" />
          ) : (
            <div className="flex aspect-square items-center justify-center p-10 text-center text-charcoal/55">{st.empty}</div>
          )}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-[3px] bg-cream px-6 py-5">
          <div>
            <p className="font-display text-3xl">{formatPrice(price)}</p>
            <p className="text-sm text-charcoal/60">
              {total} {t.common.stems(total)} · {t.wrapping[wrap.key]} · {t.ribbon[ribbon.key]}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={async () => {
                const code = encode(design);
                window.localStorage.setItem("florea-design-v1", code);
                const url = `${window.location.origin}/customize?d=${code}`;
                try {
                  await navigator.clipboard.writeText(url);
                  setInBag(false);
                  setMessage(st.savedLink);
                } catch {
                  setInBag(false);
                  setMessage(st.savedDevice);
                }
              }}
              className="btn btn-ghost px-5 py-3"
            >
              {st.saveDesign}
            </button>
            <button
              type="button"
              disabled={!valid}
              onClick={() => {
                cart.add({ type: "custom", stems: design.stems, wrapping: design.wrapping, ribbon: design.ribbon, quantity: 1 });
                setInBag(true);
                setMessage(st.inBag);
              }}
              className="btn btn-solid px-5 py-3 disabled:opacity-40"
            >
              {st.addToBag}
            </button>
          </div>
          {!valid && <p className="w-full text-xs text-burgundy">{st.limits(CUSTOM_MIN_STEMS, CUSTOM_MAX_STEMS)}</p>}
          {message && (
            <p className="w-full text-sm" role="status">
              {message}{" "}
              {inBag && (
                <Link href="/cart" className="link-line">
                  {st.viewBag}
                </Link>
              )}
            </p>
          )}
        </div>
      </div>

      {/* controls */}
      <div className="space-y-12">
        <section>
          <h2 className="font-display text-2xl">{st.step1}</h2>
          <div className="mt-5 flex flex-wrap gap-2">
            {[{ id: "all", short: st.all }, ...MATERIALS.map((m) => ({ id: m.id, short: materialText(m.id, locale).short }))].map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={material === m.id}
                onClick={() => setMaterial(m.id)}
                className={`rounded-full border px-4 py-2 text-xs uppercase tracking-[0.14em] transition ${material === m.id ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/20 hover:border-charcoal/50"}`}
              >
                {m.short}
              </button>
            ))}
          </div>
          <ul className="mt-6 divide-y divide-charcoal/10 border-y border-charcoal/10">
            {visible.map((p) => (
              <li key={p.slug} className="flex gap-4 py-4">
                <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-[3px] bg-[#efe8de]">
                  <Image src={imageFor(p)} alt="" fill sizes="64px" className="object-contain p-1" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="truncate font-medium">{productName(p.slug, p.name, locale)}</p>
                    <p className="shrink-0 text-sm text-charcoal/60">{formatPrice(livePrice(p.slug, p.priceMinor))}</p>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {p.colors.map((c) => {
                      const count = design.stems.find((s) => s.slug === p.slug && s.color === c.key)?.count ?? 0;
                      return (
                        <div key={c.key} className={`flex items-center rounded-full border text-xs ${count ? "border-charcoal" : "border-charcoal/15"}`}>
                          <button type="button" aria-label={st.removeOne(colorName(c, locale), productName(p.slug, p.name, locale))} disabled={!count} onClick={() => change(p.slug, c.key, -1)} className="h-8 w-7 disabled:opacity-25">
                            −
                          </button>
                          <span className="flex items-center gap-1.5 px-1" title={colorName(c, locale)}>
                            <span className="h-3.5 w-3.5 rounded-full ring-1 ring-charcoal/10" style={{ background: c.hex }} />
                            <span className="tabular-nums">{count}</span>
                          </span>
                          <button type="button" aria-label={st.addOne(colorName(c, locale), productName(p.slug, p.name, locale))} onClick={() => change(p.slug, c.key, 1)} className="h-8 w-7">
                            +
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl">{st.step2}</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {WRAPPINGS.map((w) => (
              <button
                key={w.key}
                type="button"
                aria-pressed={design.wrapping === w.key}
                onClick={() => setDesign((d) => ({ ...d, wrapping: w.key }))}
                className={`rounded-[3px] border p-4 text-left transition ${design.wrapping === w.key ? "border-charcoal" : "border-charcoal/15 hover:border-charcoal/40"}`}
              >
                <span className="mb-3 block h-10 rounded-[2px]" style={{ background: w.color }} />
                <span className="block text-sm font-medium">{t.wrapping[w.key]}</span>
                <span className="text-xs text-charcoal/55">{formatPrice(w.priceMinor)}</span>
              </button>
            ))}
          </div>
        </section>

        <section>
          <h2 className="font-display text-2xl">{st.step3}</h2>
          <div className="mt-5 flex flex-wrap gap-3">
            {RIBBONS.map((r) => (
              <button
                key={r.key}
                type="button"
                aria-pressed={design.ribbon === r.key}
                onClick={() => setDesign((d) => ({ ...d, ribbon: r.key }))}
                className={`flex items-center gap-2.5 rounded-full border py-2 pl-2 pr-4 text-sm transition ${design.ribbon === r.key ? "border-charcoal" : "border-charcoal/15 hover:border-charcoal/40"}`}
              >
                <span className="h-6 w-6 rounded-full ring-1 ring-charcoal/10" style={{ background: r.color }} />
                {t.ribbon[r.key]}
              </button>
            ))}
          </div>
          <p className="mt-6 text-sm text-charcoal/60">
            {st.names}
          </p>
        </section>
      </div>
    </div>
  );
}
