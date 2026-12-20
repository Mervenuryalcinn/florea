import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";
import { siteConfig } from "@/lib/site";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = { title: "Contact", description: "Questions, custom commissions and corporate gifting." };

export default function ContactPage() {
  return (
    <>
      <PageIntro eyebrow="Contact" title={<>Write to the <em className="font-editorial italic text-burgundy">atelier.</em></>} lead="Questions about an order, a custom commission or gifts for your team — we’d love to hear from you." />
      <div className="mx-auto grid max-w-[1600px] gap-14 px-5 pb-32 md:px-10 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-8">
          <div>
            <p className="eyebrow text-charcoal/50">Email</p>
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
          <p className="max-w-sm text-sm leading-relaxed text-charcoal/60">We reply within two working days. For an existing order, please include your order number (FL-…).</p>
        </div>
        <div className="rounded-[3px] bg-cream p-6 md:p-10">
          <ContactForm />
        </div>
      </div>
    </>
  );
}
