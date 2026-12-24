import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ARTISANS } from "@/lib/catalog/artisans";
import { STEM_PRODUCTS, imageFor } from "@/lib/catalog/products";
import { PageIntro } from "@/components/ui/PageIntro";
import { getT } from "@/lib/i18n/server";
import { ARTISANS_TR, materialText, productName } from "@/lib/catalog/i18n";

const COPY = {
  en: {
    title: "Artisans",
    description: "Meet the makers behind FLORÉA’s handmade flowers.",
    t1: "Made by",
    t2: "hand,",
    t3: "by name.",
    lead: "Every FLORÉA piece is made by one of our artisans. (Demo profiles — to be replaced with the real team.)",
  },
  tr: {
    title: "Zanaatkârlar",
    description: "FLORÉA’nın el yapımı çiçeklerinin arkasındaki ustalarla tanışın.",
    t1: "Elde,",
    t2: "isimle",
    t3: "yapılır.",
    lead: "Her FLORÉA parçasını zanaatkârlarımızdan biri yapar. (Demo profiller — gerçek ekiple değiştirilecek.)",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getT();
  return { title: COPY[locale].title, description: COPY[locale].description };
}

export default async function ArtisansPage() {
  const { locale } = await getT();
  const c = COPY[locale];
  return (
    <>
      <PageIntro
        eyebrow={c.title}
        title={
          <>
            {c.t1} <em className="font-editorial italic text-burgundy">{c.t2}</em> {c.t3}
          </>
        }
        lead={c.lead}
      />
      <div className="mx-auto max-w-[1600px] space-y-20 px-5 pb-32 md:px-10">
        {ARTISANS.map((a0) => ({ ...a0, ...(locale === "tr" ? ARTISANS_TR[a0.slug] : {}) })).map((a) => {
          const works = STEM_PRODUCTS.filter((p) => p.artisan === a.slug);
          return (
            <section key={a.slug} id={a.slug} className="grid gap-10 border-t border-charcoal/10 pt-12 lg:grid-cols-[1fr_2fr]">
              <div>
                <p className="eyebrow text-burgundy">{a.craft.map((m) => materialText(m, locale).name).join(" · ")}</p>
                <h2 className="mt-3 font-display text-5xl">{a.name}</h2>
                <p className="mt-5 max-w-md leading-relaxed text-charcoal/70">{a.bio}</p>
                <p className="mt-6 font-editorial text-2xl italic text-charcoal/80">“{a.quote}”</p>
              </div>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {works.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/shop/${p.slug}`} className="group block">
                      <div className="relative aspect-[4/5] overflow-hidden rounded-[3px] bg-[#efe8de]">
                        <Image src={imageFor(p)} alt={productName(p.slug, p.name, locale)} fill sizes="200px" className="object-contain p-2 transition-transform duration-700 group-hover:scale-105" />
                      </div>
                      <p className="mt-2 text-sm">{productName(p.slug, p.name, locale)}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
