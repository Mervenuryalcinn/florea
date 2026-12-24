import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { COLLECTIONS } from "@/lib/catalog/collections";
import { PRODUCTS, imageFor } from "@/lib/catalog/products";
import { PageIntro } from "@/components/ui/PageIntro";
import { getT } from "@/lib/i18n/server";
import { collectionText } from "@/lib/catalog/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t.collections.eyebrow, description: t.collections.lead };
}

export default async function CollectionsPage() {
  const { t, locale } = await getT();
  const co = t.collections;
  return (
    <>
      <PageIntro
        eyebrow={co.eyebrow}
        title={
          <>
            {co.title1} <em className="font-editorial italic text-burgundy">{co.title2}</em>
          </>
        }
        lead={co.lead}
      />
      <div className="mx-auto grid max-w-[1600px] gap-4 px-5 pb-32 sm:grid-cols-2 md:px-10 lg:grid-cols-3">
        {COLLECTIONS.map((c, i) => {
          const items = PRODUCTS.filter((p) => p.collections.includes(c.slug)).sort((a, b) => b.popularity - a.popularity);
          const hero = items[0];
          const ct = collectionText(c.slug, locale)!;
          return (
            <Link
              key={c.slug}
              href={`/collections/${c.slug}`}
              className={`group relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-[3px] p-7 ${c.ink === "light" ? "text-ivory" : "text-charcoal"} ${i % 3 === 1 ? "lg:translate-y-12" : ""}`}
              style={{ background: c.surface }}
            >
              {hero && (
                <Image
                  src={imageFor(hero)}
                  alt=""
                  fill
                  sizes="(min-width:1024px) 33vw, 50vw"
                  className="object-contain p-[14%] pt-[18%] transition-transform duration-[1.2s] ease-[var(--ease-luxe)] group-hover:scale-105"
                />
              )}
              <span className="relative flex items-center justify-between">
                <span className="eyebrow opacity-70">{items.length} {t.common.piece(items.length)}</span>
                <span className="h-3 w-3 rounded-full ring-1 ring-current/20" style={{ background: c.accent }} />
              </span>
              <span className="relative">
                <span className="block font-display text-[2.2rem] leading-none">{ct.name}</span>
                <span className="mt-2 block font-editorial text-lg italic opacity-80">{ct.tagline}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </>
  );
}
