import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopView } from "@/components/shop/ShopView";
import { PageIntro } from "@/components/ui/PageIntro";

export const metadata: Metadata = {
  title: "Shop",
  description: "Handmade fabric, knitted, glass, chocolate, brick and chenille flowers — as single stems, made-to-order bouquets or ready mixed bouquets.",
};

export default function ShopPage() {
  return (
    <>
      <PageIntro
        eyebrow="The atelier shop"
        title={
          <>
            Every flower, <em className="font-editorial italic text-burgundy">every way.</em>
          </>
        }
        lead="Buy a single stem, choose a bouquet of 5, 9 or 15 of the same flower, pick one of our mixed bouquets — or mix your own and see it in 3D before you order."
      />
      <Suspense fallback={<div className="h-[60vh]" />}>
        <ShopView />
      </Suspense>
    </>
  );
}
