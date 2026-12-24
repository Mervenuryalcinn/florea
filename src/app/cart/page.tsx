import type { Metadata } from "next";
import { CartView } from "@/components/shop/CartView";
import { PageIntro } from "@/components/ui/PageIntro";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t.cart.eyebrow, robots: { index: false } };
}

export default async function CartPage() {
  const { t } = await getT();
  return (
    <>
      <PageIntro eyebrow={t.cart.eyebrow} title={<>{t.cart.title1} <em className="font-editorial italic text-burgundy">{t.cart.title2}</em></>} />
      <CartView />
    </>
  );
}
