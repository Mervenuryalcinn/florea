import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { COLLECTIONS, COLLECTION_BY_SLUG } from "@/lib/catalog/collections";
import { PRODUCTS } from "@/lib/catalog/products";
import { ProductCard } from "@/components/shop/ProductCard";
import { getT } from "@/lib/i18n/server";
import { collectionText } from "@/lib/catalog/i18n";

export const dynamicParams = false;
export const dynamic = "force-dynamic"; // language comes from a cookie
export function generateStaticParams() {
  return COLLECTIONS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = COLLECTION_BY_SLUG[slug];
  if (!c) return {};
  const { locale } = await getT();
  const ct = collectionText(c.slug, locale)!;
  return { title: ct.name, description: ct.description };
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = COLLECTION_BY_SLUG[slug];
  if (!c) notFound();
  const { t, locale } = await getT();
  const ct = collectionText(c.slug, locale)!;
  const items = PRODUCTS.filter((p) => p.collections.includes(c.slug)).sort((a, b) => (b.kind === "arrangement" ? 5 : 0) + b.popularity - ((a.kind === "arrangement" ? 5 : 0) + a.popularity));
  const light = c.ink === "light";

  return (
    <>
      <section className={`px-5 pb-20 pt-[calc(var(--header-h)+4rem)] md:px-10 ${light ? "text-ivory" : "text-charcoal"}`} style={{ background: c.surface }}>
        <div className="mx-auto max-w-[1600px]">
          <Link href="/collections" className="link-line text-xs uppercase tracking-[0.16em] opacity-70">
            {t.collections.back}
          </Link>
          <div className="mt-10 grid gap-8 md:grid-cols-[1.3fr_1fr] md:items-end">
            <h1 className="font-display text-[clamp(3rem,8vw,7rem)] leading-[0.92]">{ct.name}</h1>
            <div>
              <p className="font-editorial text-2xl italic">{ct.tagline}</p>
              <p className="mt-4 max-w-md text-[0.98rem] leading-relaxed opacity-75">{ct.description}</p>
            </div>
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-[1600px] px-5 pb-32 pt-16 md:px-10">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-charcoal/60">{items.length} {t.common.piece(items.length)}</p>
          <Link href={`/shop?collection=${c.slug}`} className="link-line eyebrow">
            {t.collections.filterInShop}
          </Link>
        </div>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
          {items.map((p, i) => (
            <li key={p.slug}>
              <ProductCard product={p} priority={i < 4} />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
