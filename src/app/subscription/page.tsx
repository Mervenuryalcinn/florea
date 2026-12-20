import type { Metadata } from "next";
import Image from "next/image";
import { PageIntro } from "@/components/ui/PageIntro";
import { SubscriptionForm } from "./SubscriptionForm";

export const metadata: Metadata = { title: "Subscription", description: "Handmade flowers delivered weekly, fortnightly, monthly or seasonally." };

export default function SubscriptionPage() {
  return (
    <>
      <PageIntro
        eyebrow="Flower subscription"
        title={
          <>
            A new bloom, <em className="font-editorial italic text-burgundy">on your schedule.</em>
          </>
        }
        lead="Choose how often, which material and how many stems — our artisans compose something new for every delivery."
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
