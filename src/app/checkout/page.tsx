import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";
import { getT } from "@/lib/i18n/server";
import { CheckoutForm } from "./CheckoutForm";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t.checkout.eyebrow, robots: { index: false } };
}

export default async function CheckoutPage() {
  const { t } = await getT();
  return (
    <>
      <PageIntro eyebrow={t.checkout.eyebrow} title={<>{t.checkout.title1} <em className="font-editorial italic text-burgundy">{t.checkout.title2}</em></>} />
      <div className="mx-auto max-w-[1600px] px-5 pb-32 md:px-10">
        <CheckoutForm />
      </div>
    </>
  );
}
