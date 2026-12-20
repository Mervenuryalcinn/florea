import type { Metadata } from "next";
import { CartView } from "@/components/shop/CartView";
import { PageIntro } from "@/components/ui/PageIntro";

export const metadata: Metadata = { title: "Your bag", robots: { index: false } };

export default function CartPage() {
  return (
    <>
      <PageIntro eyebrow="Your bag" title={<>Your <em className="font-editorial italic text-burgundy">bouquet</em></>} />
      <CartView />
    </>
  );
}
