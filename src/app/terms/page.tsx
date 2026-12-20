import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";
import { Prose } from "@/components/ui/Prose";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <>
      <PageIntro eyebrow="Legal" title="Terms & conditions" lead="Template text — have it reviewed by a lawyer (distance sales contract and pre-information form) before launch." />
      <Prose>
        <h2>Orders</h2>
        <p>Orders are made to order by hand. An order is confirmed once payment is received; until then it is shown as “Awaiting payment”.</p>
        <h2>Prices</h2>
        <p>Prices include VAT and are confirmed by our server when you place the order. Delivery charges are shown before you order.</p>
        <h2>Handmade variation</h2>
        <p>Each piece is handmade, so small differences in colour and shape from the photos and 3D previews are part of its character. AI photo impressions are illustrations only.</p>
        <h2>Withdrawal and returns</h2>
        <p>Keepsake products may be returned unused within 14 days of delivery. Personalised products and food (chocolate) are excluded from the right of withdrawal, except when faulty.</p>
        <h2>Chocolate</h2>
        <p>Chocolate products are food, contain milk and may contain nuts. Follow the storage advice and best-before date on the box.</p>
      </Prose>
    </>
  );
}
