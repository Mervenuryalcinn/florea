import Image from "next/image";
import Link from "next/link";
import { MATERIALS } from "@/lib/catalog/materials";
import { COLLECTIONS } from "@/lib/catalog/collections";
import { PRODUCTS, STEM_PRODUCTS, imageFor } from "@/lib/catalog/products";
import { ProductCard } from "@/components/shop/ProductCard";

const SIGNATURES = [
  {
    title: "Build your own bouquet",
    text: "Mix flowers from all six crafts, choose wrapping and ribbon, and watch your bouquet take shape in 3D as you compose it.",
    href: "/customize",
  },
  {
    title: "See your bag as one bouquet",
    text: "Buy single stems or bouquets — your bag shows everything you’ve chosen together, in 3D, before you order.",
    href: "/cart",
  },
  {
    title: "A surprise made for you",
    text: "A small gift from the atelier and a handwritten occasion card with every order.",
    href: "/faq",
  },
  {
    title: "Every flower has a story",
    text: "Follow each piece from material to finished bloom, and meet the artisan whose hands made it.",
    href: "/our-story",
  },
];

export function HomeSections() {
  return (
    <div className="relative z-10">
      {/* Materials */}
      <section className="bg-ivory px-5 py-28 md:px-10 md:py-40" aria-labelledby="materials-title">
        <div className="mx-auto max-w-[1600px]">
          <div className="grid gap-10 md:grid-cols-[1fr_1.1fr] md:items-end">
            <h2 id="materials-title" className="font-display text-[clamp(2.4rem,5vw,4.8rem)] leading-[0.98]">
              Six crafts. <br />
              <em className="font-editorial italic text-burgundy">One devotion.</em>
            </h2>
            <p className="max-w-lg text-[1.02rem] leading-relaxed text-charcoal/70 md:justify-self-end">
              Each material asks for its own craft and its own patience. What they share is a promise: a flower made
              slowly, by hand, for a moment that deserves more than a few days.
            </p>
          </div>

          <ul className="mt-20 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
            {MATERIALS.map((m, i) => {
              const sample = STEM_PRODUCTS.find((p) => p.material === m.id)!;
              return (
                <li key={m.id} className={i % 2 ? "lg:mt-14" : ""}>
                  <Link
                    href={`/shop?material=${m.id}`}
                    className={`group relative flex aspect-[3/4.6] flex-col justify-between overflow-hidden rounded-[2px] p-5 ${m.ink === "light" ? "text-ivory" : "text-charcoal"}`}
                    style={{ background: m.swatch }}
                  >
                    <Image
                      src={imageFor(sample)}
                      alt=""
                      fill
                      sizes="(min-width:1024px) 16vw, 50vw"
                      className="object-contain p-[12%] pb-[30%] opacity-95 transition-transform duration-[1.4s] ease-[var(--ease-luxe)] group-hover:-translate-y-2 group-hover:scale-105"
                    />
                    <span className="relative font-editorial text-lg italic opacity-80">0{i + 1}</span>
                    <span className="relative">
                      <span className="block font-display text-[1.9rem] leading-none">{m.short}</span>
                      <span className="mt-3 flex items-center justify-between border-t border-current/25 pt-3">
                        <span className="text-[0.6rem] uppercase tracking-[0.18em] opacity-80">{m.longevity}</span>
                        <span className="transition-transform duration-500 group-hover:translate-x-1">→</span>
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Bestsellers */}
      <section className="bg-cream px-5 py-28 md:px-10" aria-labelledby="best-title">
        <div className="mx-auto max-w-[1600px]">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 id="best-title" className="font-display text-[clamp(2.2rem,4.2vw,3.8rem)] leading-none">
              Most <em className="font-editorial italic text-burgundy">loved</em>
            </h2>
            <Link href="/shop" className="btn btn-ghost">
              Shop all <span className="btn-arrow">→</span>
            </Link>
          </div>
          <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
            {[...PRODUCTS]
              .sort((x, y) => y.popularity - x.popularity)
              .slice(0, 8)
              .map((p) => (
                <li key={p.slug}>
                  <ProductCard product={p} />
                </li>
              ))}
          </ul>
        </div>
      </section>

      {/* Signature experiences */}
      <section className="bg-forest px-5 py-28 text-ivory md:px-10 md:py-40" aria-labelledby="signatures-title">
        <div className="mx-auto grid max-w-[1600px] gap-16 lg:grid-cols-[0.9fr_1.4fr]">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <p className="eyebrow text-champagne">The house of FLORÉA</p>
            <h2 id="signatures-title" className="mt-6 font-display text-[clamp(2.4rem,4.6vw,4.4rem)] leading-[0.98]">
              Made for you, <br />
              <em className="font-editorial italic text-rose">not for a season.</em>
            </h2>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-ivory/60">
              Every piece is made to order, by hand, for one particular person and moment.
            </p>
          </div>
          <ol className="divide-y divide-ivory/12 border-y border-ivory/12">
            {SIGNATURES.map((s, i) => (
              <li key={s.title}>
                <Link
                  href={s.href}
                  className="group grid grid-cols-[3.5rem_1fr_auto] items-start gap-4 py-10 md:grid-cols-[5rem_1fr_auto] md:py-12"
                >
                  <span className="font-editorial text-3xl italic text-champagne">0{i + 1}</span>
                  <span>
                    <span className="block font-display text-[1.75rem] leading-tight md:text-[2.2rem]">{s.title}</span>
                    <span className="mt-3 block max-w-xl text-[0.95rem] leading-relaxed text-ivory/65">{s.text}</span>
                  </span>
                  <span className="mt-3 text-xl text-champagne transition-transform duration-500 group-hover:translate-x-2">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Collections */}
      <section className="bg-cream px-5 py-28 md:px-10 md:py-36" aria-labelledby="collections-title">
        <div className="mx-auto max-w-[1600px]">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 id="collections-title" className="font-display text-[clamp(2.2rem,4.2vw,3.8rem)] leading-none">
              Collections <em className="font-editorial italic text-burgundy">for every chapter</em>
            </h2>
            <Link href="/collections" className="btn btn-ghost">
              All collections <span className="btn-arrow">→</span>
            </Link>
          </div>
          <ul className="mt-16 border-t border-charcoal/15">
            {COLLECTIONS.map((c) => (
              <li key={c.slug} className="border-b border-charcoal/15">
                <Link href={`/collections/${c.slug}`} className="group flex items-center gap-6 py-6 md:py-7">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full ring-1 ring-charcoal/10 transition-transform duration-700 ease-[var(--ease-luxe)] group-hover:scale-[2.2]"
                    style={{ background: c.accent }}
                  />
                  <span className="font-display text-[clamp(1.6rem,3.2vw,2.8rem)] leading-none transition-transform duration-700 ease-[var(--ease-luxe)] group-hover:translate-x-3">
                    {c.name}
                  </span>
                  <span className="eyebrow ml-auto opacity-0 transition-opacity duration-500 group-hover:opacity-60">
                    Explore
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Sustainability */}
      <section className="bg-ivory px-5 py-28 md:px-10 md:py-40" aria-labelledby="sustain-title">
        <div className="mx-auto grid max-w-[1600px] gap-14 lg:grid-cols-2 lg:items-center">
          <h2 id="sustain-title" className="font-display text-[clamp(2.6rem,5.4vw,5.2rem)] leading-[0.96]">
            Beauty that lasts <br />
            <em className="font-editorial italic text-forest">beyond seasons.</em>
          </h2>
          <div className="space-y-6 text-[1.02rem] leading-relaxed text-charcoal/75">
            <p>
              A fabric, knitted or glass flower does not need to be replaced next week. Cared for, it can stay with you
              for years — and be moved, rearranged and given a second life.
            </p>
            <p>
              We tell you what each piece is made of, and we are working towards packaging that is as considered as what
              it holds. Where we make a claim about materials or packaging, we will show you the detail behind it.
            </p>
            <p className="border-l-2 border-champagne pl-4 text-sm text-charcoal/65">
              Chocolate flowers are the exception: they are food, made to be enjoyed. Each box carries its storage
              advice and best-before date.
            </p>
            <Link href="/sustainability" className="link-line eyebrow inline-block pb-1">
              Read our approach →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
