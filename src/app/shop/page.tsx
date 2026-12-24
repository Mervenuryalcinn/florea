import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopView } from "@/components/shop/ShopView";
import { PageIntro } from "@/components/ui/PageIntro";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t.nav.shop, description: t.shop.lead };
}

export default async function ShopPage() {
  const { t } = await getT();
  return (
    <>
      <PageIntro
        eyebrow={t.shop.eyebrow}
        title={
          <>
            {t.shop.title1} <em className="font-editorial italic text-burgundy">{t.shop.title2}</em>
          </>
        }
        lead={t.shop.lead}
      />
      <Suspense fallback={<div className="h-[60vh]" />}>
        <ShopView />
      </Suspense>
    </>
  );
}
