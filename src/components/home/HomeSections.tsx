import Link from "next/link";

const MATERIALS = [
  {
    no: "I",
    name: "Fabric",
    line: "Silk, satin & velvet",
    lasts: "Keepsake · lasts for years",
    field: "from-[#ecd0cc] via-[#e2b6b4] to-[#c98f93]",
    ink: "text-charcoal",
  },
  {
    no: "II",
    name: "Knitted",
    line: "Yarn, stitch by stitch",
    lasts: "Keepsake · lasts for years",
    field: "from-[#f3ebe0] via-[#e5d6c2] to-[#b9c2ad]",
    ink: "text-charcoal",
  },
  {
    no: "III",
    name: "Glass",
    line: "Drawn & shaped in the flame",
    lasts: "Keepsake · handle with care",
    field: "from-[#2f4c42] via-[#263e35] to-[#1a2b25]",
    ink: "text-ivory",
  },
  {
    no: "IV",
    name: "Chocolate",
    line: "Tempered, gilded, edible",
    lasts: "Edible · has a best-before date",
    field: "from-[#5a3426] via-[#3b2017] to-[#21130e]",
    ink: "text-ivory",
  },
];

const SIGNATURES = [
  {
    title: "Build your own bouquet",
    text: "Choose flowers, materials, colours, wrapping and ribbon, and watch your bouquet change in 3D as you compose it.",
    href: "/customize",
  },
  {
    title: "See it in your space",
    text: "Place a bouquet on your table or shelf through your phone’s camera before you order — on supported devices.",
    href: "/shop",
  },
  {
    title: "A surprise made for you",
    text: "A small gift, a handwritten note and an occasion card with every order — and, if you wish, a zodiac-themed touch.",
    href: "/subscription",
  },
  {
    title: "Every flower has a story",
    text: "Follow each piece from material to finished bloom, and meet the artisan whose hands made it.",
    href: "/our-story",
  },
];

const COLLECTIONS = [
  { name: "Mother’s Day", tone: "#D9A6A7" },
  { name: "Valentine’s Day", tone: "#743C50" },
  { name: "Anniversary", tone: "#C4A77D" },
  { name: "Wedding", tone: "#EFE6DA" },
  { name: "Forever Flowers", tone: "#263E35" },
  { name: "Chocolate Moments", tone: "#3B2017" },
  { name: "Winter Elegance", tone: "#B9C4C9" },
  { name: "Just Because", tone: "#E2C9A6" },
  { name: "Birthday", tone: "#E8B9A0" },
];

export function HomeSections() {
  return (
    <div className="relative z-10">
      {/* Materials */}
      <section className="bg-ivory px-5 py-28 md:px-10 md:py-40" aria-labelledby="materials-title">
        <div className="mx-auto max-w-[1600px]">
          <div className="grid gap-10 md:grid-cols-[1fr_1.1fr] md:items-end">
            <h2 id="materials-title" className="font-display text-[clamp(2.4rem,5vw,4.8rem)] leading-[0.98]">
              Four materials. <br />
              <em className="font-editorial italic text-burgundy">One devotion.</em>
            </h2>
            <p className="max-w-lg text-[1.02rem] leading-relaxed text-charcoal/70 md:justify-self-end">
              Each material asks for its own craft and its own patience. What they share is a promise: a flower made
              slowly, by hand, for a moment that deserves more than a few days.
            </p>
          </div>

          <ul className="mt-20 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {MATERIALS.map((m, i) => (
              <li key={m.name} className={i % 2 ? "lg:mt-16" : ""}>
                <Link
                  href="/shop"
                  className={`group relative flex aspect-[3/4.4] flex-col justify-between overflow-hidden rounded-[2px] bg-gradient-to-br p-7 ${m.field} ${m.ink}`}
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full border border-current opacity-15 transition-transform duration-[1.6s] ease-[var(--ease-luxe)] group-hover:scale-125"
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -right-6 -top-6 h-40 w-40 rounded-full border border-current opacity-10 transition-transform duration-[1.6s] ease-[var(--ease-luxe)] group-hover:scale-150"
                  />
                  <span className="font-editorial text-xl italic opacity-80">{m.no}</span>
                  <span>
                    <span className="block font-display text-[2.6rem] leading-none">{m.name}</span>
                    <span className="mt-3 block font-editorial text-lg italic opacity-80">{m.line}</span>
                    <span className="mt-8 flex items-center justify-between border-t border-current/25 pt-4">
                      <span className="eyebrow opacity-75">{m.lasts}</span>
                      <span className="transition-transform duration-500 group-hover:translate-x-1">→</span>
                    </span>
                  </span>
                </Link>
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
              These experiences open one by one as the atelier grows. Each link shows its current status honestly.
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
              <li key={c.name} className="border-b border-charcoal/15">
                <Link href="/collections" className="group flex items-center gap-6 py-6 md:py-7">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full ring-1 ring-charcoal/10 transition-transform duration-700 ease-[var(--ease-luxe)] group-hover:scale-[2.2]"
                    style={{ background: c.tone }}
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
