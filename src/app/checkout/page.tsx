import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";
import { CheckoutForm } from "./CheckoutForm";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <>
      <PageIntro eyebrow="Checkout" title={<>Almost <em className="font-editorial italic text-burgundy">yours.</em></>} />
      <div className="mx-auto max-w-[1600px] px-5 pb-32 md:px-10">
        <CheckoutForm />
      </div>
    </>
  );
}
