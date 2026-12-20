import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ARTISANS } from "@/lib/catalog/artisans";
import { MATERIAL_BY_ID } from "@/lib/catalog/materials";
import { STEM_PRODUCTS, imageFor } from "@/lib/catalog/products";
import { PageIntro } from "@/components/ui/PageIntro";

export const metadata: Metadata = { title: "Artisans", description: "Meet the makers behind FLORÉA’s handmade flowers." };

export default function ArtisansPage() {
  return (
    <>
      <PageIntro
        eyebrow="Artisans"
        title={
          <>
            Made by <em className="font-editorial italic text-burgundy">hand,</em> by name.
          </>
        }
        lead="Every FLORÉA piece is made by one of our artisans. (Demo profiles — to be replaced with the real team.)"
      />
      <div className="mx-auto max-w-[1600px] space-y-20 px-5 pb-32 md:px-10">
        {ARTISANS.map((a) => {
          const works = STEM_PRODUCTS.filter((p) => p.artisan === a.slug);
          return (
            <section key={a.slug} id={a.slug} className="grid gap-10 border-t border-charcoal/10 pt-12 lg:grid-cols-[1fr_2fr]">
              <div>
                <p className="eyebrow text-burgundy">{a.craft.map((c) => MATERIAL_BY_ID[c].name).join(" · ")}</p>
                <h2 className="mt-3 font-display text-5xl">{a.name}</h2>
                <p className="mt-5 max-w-md leading-relaxed text-charcoal/70">{a.bio}</p>
                <p className="mt-6 font-editorial text-2xl italic text-charcoal/80">“{a.quote}”</p>
              </div>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {works.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/shop/${p.slug}`} className="group block">
                      <div className="relative aspect-[4/5] overflow-hidden rounded-[3px] bg-[#efe8de]">
                        <Image src={imageFor(p)} alt={p.name} fill sizes="200px" className="object-contain p-2 transition-transform duration-700 group-hover:scale-105" />
                      </div>
                      <p className="mt-2 text-sm">{p.name}</p>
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
