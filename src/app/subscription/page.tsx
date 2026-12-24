import type { Metadata } from "next";
import Image from "next/image";
import { PageIntro } from "@/components/ui/PageIntro";
import { getT } from "@/lib/i18n/server";
import { SubscriptionForm } from "./SubscriptionForm";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t.subscription.eyebrow, description: t.subscription.lead };
}

export default async function SubscriptionPage() {
  const { t } = await getT();
  const s = t.subscription;
  return (
    <>
      <PageIntro
        eyebrow={s.eyebrow}
        title={
          <>
            {s.title1} <em className="font-editorial italic text-burgundy">{s.title2}</em>
          </>
        }
        lead={s.lead}
      />
      <div className="mx-auto grid max-w-[1600px] gap-12 px-5 pb-32 md:px-10 lg:grid-cols-2">
        <div className="relative hidden aspect-[4/5] overflow-hidden rounded-[3px] bg-[#efe8de] lg:block">
          <Image src="/catalog/winter-elegance-bouquet/bouquet.webp" alt="" fill sizes="50vw" className="object-contain p-[10%]" />
        </div>
        <div className="rounded-[3px] bg-cream p-6 md:p-10">
          <SubscriptionForm />
        </div>
      </div>
    </>
  );
}
