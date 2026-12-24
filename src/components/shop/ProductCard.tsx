"use client";

import Image from "next/image";
import Link from "next/link";
import { bouquetImageFor, imageFor, productMaterials } from "@/lib/catalog/products";
import { formatPrice } from "@/lib/catalog/pricing";
import { materialText, productText } from "@/lib/catalog/i18n";
import type { Product } from "@/lib/catalog/types";
import { useT } from "@/lib/i18n/client";
import { useLiveCatalog } from "@/lib/store/live";
import { WishlistButton } from "./WishlistButton";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { t, locale } = useT();
  const live = useLiveCatalog().rows[product.slug];
  const price = live?.price ?? product.priceMinor;
  const soldOut = live?.stock === 0;
  const fewLeft = live?.stock != null && live.stock > 0 && live.stock <= 5 ? live.stock : null;

  const isStem = product.kind === "stem";
  const materials = productMaterials(product);
  const text = productText(product, locale);
  const label = isStem
    ? materialText(product.material, locale).short
    : `${t.common.bouquet} · ${materials.map((m) => materialText(m, locale).short).join(" + ")}`;
  const edible = materials.includes("chocolate");

  return (
    <article className="group relative">
      <Link href={`/shop/${product.slug}`} className="block focus-visible:outline-none">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[3px] bg-[#efe8de] transition-colors duration-700 group-hover:bg-[#ebe2d6]">
          <div aria-hidden className="absolute inset-x-[12%] bottom-[9%] h-[6%] rounded-[50%] bg-charcoal/10 blur-xl" />
          <Image
            src={imageFor(product)}
            alt={text.name}
            fill
            sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 50vw"
            priority={priority}
            className={`object-contain p-[6%] transition-all duration-700 ease-[var(--ease-luxe)] ${
              isStem ? "group-hover:scale-[0.96] group-hover:opacity-0" : "group-hover:scale-[1.04]"
            } ${soldOut ? "opacity-50 grayscale" : ""}`}
          />
          {isStem && (
            <Image
              src={bouquetImageFor(product)}
              alt=""
              fill
              sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 50vw"
              className="scale-[1.04] object-contain p-[6%] opacity-0 transition-all duration-700 ease-[var(--ease-luxe)] group-hover:scale-100 group-hover:opacity-100"
            />
          )}
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {soldOut && <span className="rounded-full bg-burgundy px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.16em] text-ivory">{t.shop.soldOut}</span>}
            {!soldOut && fewLeft && <span className="rounded-full bg-champagne px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.16em] text-charcoal">{t.shop.fewLeft(fewLeft)}</span>}
            {!isStem && <span className="rounded-full bg-charcoal px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.16em] text-ivory">{t.common.readyBouquet}</span>}
            {edible && <span className="rounded-full bg-ivory/90 px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.16em] text-charcoal">{t.common.edible}</span>}
          </div>
          {isStem && (
            <span className="absolute bottom-3 left-3 rounded-full bg-ivory/90 px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.16em] text-charcoal opacity-0 transition-opacity duration-500 group-hover:opacity-100">
              {t.common.asBouquet}
            </span>
          )}
        </div>
        <div className="mt-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="eyebrow text-[0.6rem] text-charcoal/50">{label}</p>
            <h3 className="mt-1.5 truncate font-display text-[1.25rem] leading-tight">{text.name}</h3>
            <p className="mt-1 text-sm text-charcoal/70">
              {isStem ? (
                <>
                  {t.common.from} {formatPrice(price)} <span className="text-charcoal/45">{t.common.perStem}</span>
                </>
              ) : (
                formatPrice(price)
              )}
            </p>
          </div>
          {isStem && (
            <div className="mt-1 flex shrink-0 -space-x-1">
              {product.colors.slice(0, 4).map((c) => (
                <span key={c.key} title={c.name} className="h-3.5 w-3.5 rounded-full ring-2 ring-ivory" style={{ background: c.hex }} />
              ))}
            </div>
          )}
        </div>
      </Link>
      <WishlistButton
        slug={product.slug}
        className="absolute right-3 top-3 h-9 w-9 justify-center rounded-full bg-ivory/85 text-charcoal backdrop-blur hover:bg-ivory"
      />
    </article>
  );
}
