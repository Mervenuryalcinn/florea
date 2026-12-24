import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";
import { siteConfig } from "@/lib/site";
import { getT } from "@/lib/i18n/server";
import { ContactForm } from "./ContactForm";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t.contact.eyebrow, description: t.contact.lead };
}

export default async function ContactPage() {
  const { t } = await getT();
  const c = t.contact;
  return (
    <>
      <PageIntro eyebrow={c.eyebrow} title={<>{c.title1} <em className="font-editorial italic text-burgundy">{c.title2}</em></>} lead={c.lead} />
      <div className="mx-auto grid max-w-[1600px] gap-14 px-5 pb-32 md:px-10 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-8">
          <div>
            <p className="eyebrow text-charcoal/50">{c.email}</p>
            <a href={`mailto:${siteConfig.supportEmail}`} className="link-line mt-2 inline-block font-editorial text-2xl italic">
              {siteConfig.supportEmail}
            </a>
          </div>
          <div>
            <p className="eyebrow text-charcoal/50">Instagram</p>
            <a href={siteConfig.instagramUrl} target="_blank" rel="noopener noreferrer" className="link-line mt-2 inline-block font-editorial text-2xl italic">
              {siteConfig.instagramHandle}
            </a>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-charcoal/60">{c.reply}</p>
        </div>
        <div className="rounded-[3px] bg-cream p-6 md:p-10">
          <ContactForm />
        </div>
      </div>
    </>
  );
}
