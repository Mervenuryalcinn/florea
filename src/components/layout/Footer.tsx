import Link from "next/link";
import { siteConfig } from "@/lib/site";
import { NewsletterForm } from "./NewsletterForm";
import { InstagramIcon } from "./Icons";

const columns = [
  {
    title: "Explore",
    links: [
      { href: "/shop", label: "Shop all" },
      { href: "/collections", label: "Collections" },
      { href: "/customize", label: "Bouquet Studio" },
      { href: "/subscription", label: "Subscription" },
    ],
  },
  {
    title: "The House",
    links: [
      { href: "/our-story", label: "Our Story" },
      { href: "/artisans", label: "Artisans" },
      { href: "/sustainability", label: "Sustainability" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Care",
    links: [
      { href: "/faq", label: "FAQ & Delivery" },
      { href: "/account", label: "My account" },
      { href: "/wishlist", label: "Wishlist" },
      { href: "/privacy", label: "Privacy (KVKK)" },
      { href: "/terms", label: "Terms & Conditions" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative z-10 bg-charcoal text-ivory">
      <div className="mx-auto max-w-[1600px] px-5 pb-10 pt-24 md:px-10">
        <div className="grid gap-16 lg:grid-cols-[1.2fr_2fr]">
          <div className="max-w-md">
            <p className="font-display text-[2.4rem] leading-[1.05] md:text-[3rem]">
              Flowers <em className="font-editorial text-champagne">beyond</em> time.
            </p>
            <p className="mt-6 text-[0.95rem] leading-relaxed text-ivory/65">
              Every FLORÉA flower is made by hand — cut from fabric, knitted stitch by stitch, shaped in glass or
              tempered in chocolate — so that a moment can be kept long after the day has passed.
            </p>
            <div className="mt-10">
              <p className="eyebrow mb-4 text-champagne">Letters from the atelier</p>
              <NewsletterForm />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {columns.map((col) => (
              <div key={col.title}>
                <p className="eyebrow mb-6 text-ivory/50">{col.title}</p>
                <ul className="space-y-3.5 text-[0.95rem]">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="link-line text-ivory/85 hover:text-ivory">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="col-span-2 sm:col-span-3">
              <p className="eyebrow mb-4 text-ivory/50">Customer support</p>
              <a href={`mailto:${siteConfig.supportEmail}`} className="link-line font-editorial text-2xl italic">
                {siteConfig.supportEmail}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-24 select-none font-display text-[19vw] leading-[0.8] tracking-[0.06em] text-ivory/[0.06] lg:text-[16vw]">
          FLORÉA
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-ivory/10 pt-6 text-xs text-ivory/50 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} FLORÉA. Handmade flowers. All rights reserved.</p>
          <a
            href={siteConfig.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 hover:text-ivory"
          >
            <InstagramIcon className="h-4 w-4" /> {siteConfig.instagramHandle}
          </a>
        </div>
      </div>
    </footer>
  );
}
