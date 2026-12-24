"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { MATERIALS, MATERIAL_BY_ID } from "@/lib/catalog/materials";
import { COLLECTIONS, COLLECTION_BY_SLUG } from "@/lib/catalog/collections";
import { PRODUCTS, productColorFamilies, productMaterials } from "@/lib/catalog/products";
import type { ColorFamily, MaterialId } from "@/lib/catalog/types";
import { ProductCard } from "./ProductCard";
import { useT } from "@/lib/i18n/client";
import { collectionText, materialText, productText } from "@/lib/catalog/i18n";
import { useLiveCatalog } from "@/lib/store/live";

export const COLOR_FAMILIES: { key: ColorFamily; name: string; swatch: string }[] = [
  { key: "white", name: "White & ivory", swatch: "#f3ede2" },
  { key: "pink", name: "Pink", swatch: "#eeb3bf" },
  { key: "red", name: "Red", swatch: "#c8303a" },
  { key: "burgundy", name: "Burgundy", swatch: "#6e3047" },
  { key: "peach", name: "Peach & orange", swatch: "#f0a77c" },
  { key: "yellow", name: "Yellow", swatch: "#f2cf55" },
  { key: "lilac", name: "Lilac & purple", swatch: "#b49ad8" },
  { key: "blue", name: "Blue & aqua", swatch: "#7fb8d9" },
  { key: "green", name: "Green", swatch: "#9fb294" },
  { key: "amber", name: "Amber", swatch: "#e8b56d" },
  { key: "clear", name: "Clear glass", swatch: "linear-gradient(135deg,#ffffff,#dbe9ea)" },
  { key: "brown", name: "Chocolate", swatch: "#5a3424" },
];

const PRICES = [
  { key: "u300", name: "Under ₺300", min: 0, max: 30_000 },
  { key: "300-1000", name: "₺300 – ₺1,000", min: 30_000, max: 100_000 },
  { key: "1000-3000", name: "₺1,000 – ₺3,000", min: 100_000, max: 300_000 },
  { key: "3000", name: "₺3,000 and above", min: 300_000, max: Infinity },
];

const FORMATS = [
  { key: "stem", name: "Single stems & made-to-order bouquets" },
  { key: "arrangement", name: "Ready-made mixed bouquets" },
];

const SORTS = [
  { key: "featured", name: "Featured" },
  { key: "popular", name: "Most popular" },
  { key: "newest", name: "Newest" },
  { key: "price-asc", name: "Price: low to high" },
  { key: "price-desc", name: "Price: high to low" },
];

type Key = "material" | "collection" | "color" | "format" | "price";

export function ShopView() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [drawer, setDrawer] = useState(false);
  const { t, locale } = useT();
  const live = useLiveCatalog();

  const list = (k: Key) => params.getAll(k);
  const q = params.get("q") ?? "";
  const sort = params.get("sort") ?? "featured";

  function update(mut: (p: URLSearchParams) => void) {
    const next = new URLSearchParams(params.toString());
    mut(next);
    const s = next.toString();
    router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false });
  }
  function toggle(k: Key, v: string) {
    update((p) => {
      const cur = p.getAll(k);
      p.delete(k);
      (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]).forEach((x) => p.append(k, x));
    });
  }

  const results = useMemo(() => {
    const materials = params.getAll("material");
    const collections = params.getAll("collection");
    const colors = params.getAll("color");
    const formats = params.getAll("format");
    const prices = PRICES.filter((p) => params.getAll("price").includes(p.key));
    const needle = q.trim().toLowerCase();

    const out = PRODUCTS.filter((p) => {
      if (live.rows[p.slug] && !live.rows[p.slug].active) return false;
      const mats = productMaterials(p);
      if (materials.length && !mats.some((m) => materials.includes(m))) return false;
      if (collections.length && !p.collections.some((c) => collections.includes(c))) return false;
      if (colors.length && !productColorFamilies(p).some((c) => colors.includes(c))) return false;
      if (formats.length && !formats.includes(p.kind)) return false;
      if (prices.length && !prices.some((r) => p.priceMinor >= r.min && p.priceMinor < r.max)) return false;
      if (needle) {
        const tx = productText(p, locale);
        const hay = [
          p.name,
          tx.name,
          tx.tagline,
          tx.description,
          ...mats.flatMap((m) => [MATERIAL_BY_ID[m].name, materialText(m, locale).name]),
          ...p.collections.flatMap((c) => [COLLECTION_BY_SLUG[c]?.name ?? "", collectionText(c, locale)?.name ?? ""]),
        ]
          .join(" ")
          .toLowerCase();
        if (!needle.split(/\s+/).every((w) => hay.includes(w))) return false;
      }
      return true;
    });

    const sorted = [...out];
    if (sort === "price-asc") sorted.sort((a, b) => a.priceMinor - b.priceMinor);
    else if (sort === "price-desc") sorted.sort((a, b) => b.priceMinor - a.priceMinor);
    else if (sort === "newest") sorted.sort((a, b) => b.addedAt.localeCompare(a.addedAt));
    else if (sort === "popular") sorted.sort((a, b) => b.popularity - a.popularity);
    else sorted.sort((a, b) => (b.kind === "arrangement" ? 6 : 0) + b.popularity - ((a.kind === "arrangement" ? 6 : 0) + a.popularity));
    return sorted;
  }, [params, q, sort, live, locale]);

  const chips: { k: Key; v: string; label: string }[] = [
    ...list("material").map((v) => ({ k: "material" as Key, v, label: MATERIAL_BY_ID[v as MaterialId] ? materialText(v as MaterialId, locale).short : v })),
    ...list("collection").map((v) => ({ k: "collection" as Key, v, label: collectionText(v, locale)?.name ?? v })),
    ...list("color").map((v) => ({ k: "color" as Key, v, label: t.shop.colors[v as ColorFamily] ?? v })),
    ...list("format").map((v) => ({ k: "format" as Key, v, label: v === "stem" ? t.shop.chipStem : t.shop.chipArrangement })),
    ...list("price").map((v) => ({ k: "price" as Key, v, label: t.shop.prices[v as keyof typeof t.shop.prices] ?? v })),
  ];

  const filters = (
    <div className="space-y-9">
      <FilterGroup title={t.shop.material}>
        {MATERIALS.map((m) => (
          <Check key={m.id} checked={list("material").includes(m.id)} onChange={() => toggle("material", m.id)}>
            <span className="h-3.5 w-3.5 rounded-full" style={{ background: m.swatch }} />
            {materialText(m.id, locale).name}
          </Check>
        ))}
      </FilterGroup>
      <FilterGroup title={t.shop.howToBuy}>
        {FORMATS.map((f) => (
          <Check key={f.key} checked={list("format").includes(f.key)} onChange={() => toggle("format", f.key)}>
            {f.key === "stem" ? t.shop.formatStem : t.shop.formatArrangement}
          </Check>
        ))}
      </FilterGroup>
      <FilterGroup title={t.shop.colour}>
        <div className="flex flex-wrap gap-2">
          {COLOR_FAMILIES.map((c) => {
            const on = list("color").includes(c.key);
            return (
              <button
                key={c.key}
                type="button"
                title={t.shop.colors[c.key]}
                aria-label={t.shop.colors[c.key]}
                aria-pressed={on}
                onClick={() => toggle("color", c.key)}
                className={`h-8 w-8 rounded-full ring-offset-2 ring-offset-ivory transition ${on ? "ring-2 ring-charcoal" : "ring-1 ring-charcoal/15 hover:ring-charcoal/50"}`}
                style={{ background: c.swatch }}
              />
            );
          })}
        </div>
      </FilterGroup>
      <FilterGroup title={t.shop.collection}>
        {COLLECTIONS.map((c) => (
          <Check key={c.slug} checked={list("collection").includes(c.slug)} onChange={() => toggle("collection", c.slug)}>
            {collectionText(c.slug, locale)?.name}
          </Check>
        ))}
      </FilterGroup>
      <FilterGroup title={t.shop.price}>
        {PRICES.map((p) => (
          <Check key={p.key} checked={list("price").includes(p.key)} onChange={() => toggle("price", p.key)}>
            {t.shop.prices[p.key as keyof typeof t.shop.prices]}
          </Check>
        ))}
      </FilterGroup>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1600px] px-5 pb-28 md:px-10">
      {/* toolbar */}
      <div className="flex flex-wrap items-center gap-3 border-y border-charcoal/10 py-4">
        <label className="relative flex min-w-[200px] flex-1 items-center md:max-w-sm">
          <span className="sr-only">{t.shop.searchLabel}</span>
          <svg className="absolute left-3 h-4 w-4 text-charcoal/50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m20 20-4.6-4.6" />
          </svg>
          <input
            type="search"
            defaultValue={q}
            placeholder={t.shop.searchPlaceholder}
            onChange={(e) => {
              const v = e.target.value;
              update((p) => (v ? p.set("q", v) : p.delete("q")));
            }}
            className="w-full rounded-full border border-charcoal/15 bg-ivory py-2.5 pl-9 pr-4 text-sm placeholder:text-charcoal/40 focus:border-charcoal/40 focus:outline-none"
          />
        </label>
        <button type="button" onClick={() => setDrawer(true)} className="btn btn-ghost px-5 py-2.5 lg:hidden">
          {t.shop.filters} {chips.length > 0 && `(${chips.length})`}
        </button>
        <div className="ml-auto flex items-center gap-3">
          <span className="hidden text-sm text-charcoal/55 sm:inline">
            {results.length} {t.common.piece(results.length)}
          </span>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-charcoal/55">{t.shop.sort}</span>
            <select
              value={sort}
              onChange={(e) => update((p) => (e.target.value === "featured" ? p.delete("sort") : p.set("sort", e.target.value)))}
              className="rounded-full border border-charcoal/15 bg-ivory px-3 py-2 text-sm focus:outline-none"
            >
              {SORTS.map((s) => (
                <option key={s.key} value={s.key}>
                  {t.shop.sorts[s.key as keyof typeof t.shop.sorts]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {chips.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {chips.map((c) => (
            <button
              key={`${c.k}:${c.v}`}
              type="button"
              onClick={() => toggle(c.k, c.v)}
              className="inline-flex items-center gap-2 rounded-full bg-cream px-3.5 py-1.5 text-xs hover:bg-[#e8ddd0]"
            >
              {c.label} <span aria-hidden>×</span>
              <span className="sr-only">{t.shop.removeFilter}</span>
            </button>
          ))}
          <button type="button" onClick={() => router.replace(pathname, { scroll: false })} className="link-line ml-2 text-xs uppercase tracking-[0.16em]">
            {t.common.clearAll}
          </button>
        </div>
      )}

      <div className="mt-8 grid gap-12 lg:grid-cols-[250px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-[calc(var(--header-h)+1rem)] max-h-[calc(100vh-var(--header-h)-2rem)] overflow-y-auto pb-10 pr-2">{filters}</div>
        </aside>

        <div>
          {results.length === 0 ? (
            <div className="flex flex-col items-start gap-5 rounded-[3px] bg-cream px-8 py-16">
              <p className="font-display text-3xl">{t.shop.emptyTitle}</p>
              <p className="max-w-md text-sm text-charcoal/65">{t.shop.emptyText}</p>
              <button type="button" onClick={() => router.replace(pathname, { scroll: false })} className="btn btn-solid">
                {t.shop.clearFilters}
              </button>
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 2xl:grid-cols-4">
              {results.map((p, i) => (
                <li key={p.slug}>
                  <ProductCard product={p} priority={i < 4} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <AnimatePresence>
        {drawer && (
          <motion.div className="fixed inset-0 z-[70] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button type="button" aria-label={t.shop.closeFilters} className="absolute inset-0 bg-charcoal/40" onClick={() => setDrawer(false)} />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={t.shop.filters}
              className="absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col bg-ivory"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-center justify-between border-b border-charcoal/10 px-6 py-5">
                <span className="eyebrow">{t.shop.filters}</span>
                <button type="button" onClick={() => setDrawer(false)} className="eyebrow">
                  {t.header.close}
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-6 py-6">{filters}</div>
              <div className="border-t border-charcoal/10 p-5">
                <button type="button" onClick={() => setDrawer(false)} className="btn btn-solid w-full justify-center">
                  {t.shop.show(results.length)}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="eyebrow mb-4 text-charcoal/55">{title}</legend>
      <div className="space-y-2.5">{children}</div>
    </fieldset>
  );
}

function Check({ checked, onChange, children }: { checked: boolean; onChange: () => void; children: React.ReactNode }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-[0.92rem] text-charcoal/85 hover:text-charcoal">
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        aria-hidden
        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border transition peer-focus-visible:ring-2 peer-focus-visible:ring-champagne ${
          checked ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/30"
        }`}
      >
        {checked && (
          <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m2.5 6.2 2.3 2.3 4.7-5" />
          </svg>
        )}
      </span>
      <span className="flex items-center gap-2.5">{children}</span>
    </label>
  );
}
