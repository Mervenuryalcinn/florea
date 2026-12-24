import Link from "next/link";
import { siteConfig } from "@/lib/site";
import { getT } from "@/lib/i18n/server";
import { NewsletterForm } from "./NewsletterForm";
import { InstagramIcon } from "./Icons";
import { LocaleSwitcher } from "./LocaleSwitcher";

export async function Footer() {
  const { t } = await getT();
  const f = t.footer;
  const columns = [
    {
      title: f.explore,
      links: [
        { href: "/shop", label: f.shopAll },
        { href: "/collections", label: t.nav.collections },
        { href: "/customize", label: f.studio },
        { href: "/subscription", label: t.nav.subscription },
      ],
    },
    {
      title: f.house,
      links: [
        { href: "/our-story", label: t.nav.story },
        { href: "/artisans", label: f.artisans },
        { href: "/sustainability", label: f.sustainability },
        { href: "/contact", label: f.contact },
      ],
    },
    {
      title: f.care,
      links: [
        { href: "/faq", label: f.faq },
        { href: "/account", label: t.header.account },
        { href: "/wishlist", label: t.header.wishlist },
        { href: "/privacy", label: f.privacy },
        { href: "/terms", label: f.terms },
      ],
    },
  ];

  return (
    <footer className="relative z-10 bg-charcoal text-ivory">
      <div className="mx-auto max-w-[1600px] px-5 pb-10 pt-24 md:px-10">
        <div className="grid gap-16 lg:grid-cols-[1.2fr_2fr]">
          <div className="max-w-md">
            <p className="font-display text-[2.4rem] leading-[1.05] md:text-[3rem]">
              {f.tagline1} <em className="font-editorial text-champagne">{f.tagline2}</em> {f.tagline3}
            </p>
            <p className="mt-6 text-[0.95rem] leading-relaxed text-ivory/65">{f.about}</p>
            <div className="mt-10">
              <p className="eyebrow mb-4 text-champagne">{f.letters}</p>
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
              <p className="eyebrow mb-4 text-ivory/50">{f.support}</p>
              <a href={`mailto:${siteConfig.supportEmail}`} className="link-line font-editorial text-2xl italic">
                {siteConfig.supportEmail}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-24 select-none font-display text-[19vw] leading-[0.8] tracking-[0.06em] text-ivory/[0.06] lg:text-[16vw]">FLORÉA</div>

        <div className="mt-8 flex flex-col gap-4 border-t border-ivory/10 pt-6 text-xs text-ivory/50 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} FLORÉA. {f.rights}
          </p>
          <div className="flex items-center gap-6">
            <LocaleSwitcher className="text-ivory/70" />
            <a href={siteConfig.instagramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-ivory">
              <InstagramIcon className="h-4 w-4" /> {siteConfig.instagramHandle}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
