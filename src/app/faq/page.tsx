import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/ui/PageIntro";
import { FREE_SHIPPING_FROM_MINOR, SHIPPING_MINOR, formatPrice } from "@/lib/catalog/pricing";

export const metadata: Metadata = { title: "FAQ", description: "Delivery, care, chocolate storage, custom bouquets and returns." };

const FAQ = [
  ["How can I buy a flower?", "Three ways: as a single stem, as a bouquet of 5, 9 or 15 of the same flower, or as one of our ready mixed bouquets. You can also mix any flowers in the Bouquet Studio, or add single stems to your bag and ask us to hand-tie them into one bouquet."],
  ["Can I see what my bouquet will look like?", "Yes. Your bag shows everything you’ve chosen together as one bouquet in 3D, and you can turn it with your finger or mouse. On stores where it is enabled, you can also create an AI photo impression."],
  ["How long does it take?", "Every piece is made to order. Production time is shown on each product (usually 1–10 days), plus delivery."],
  ["How much is delivery?", `Delivery is ${formatPrice(SHIPPING_MINOR)}, and free for orders over ${formatPrice(FREE_SHIPPING_FROM_MINOR)}.`],
  ["How do I pay?", "Online card payment is being connected. Until then, orders are saved as “Awaiting payment” and we contact you to confirm payment before we start making them. No card details are ever stored on our site."],
  ["How long do chocolate flowers keep?", "Chocolate flowers are food. Store them somewhere cool and dry, away from sunlight, and enjoy them before the best-before date on the box. They contain milk and may contain nuts."],
  ["How do I care for fabric, knitted and chenille flowers?", "Dust them gently with a soft brush or a cool hairdryer, and keep them out of strong direct sunlight to protect the colours."],
  ["Are brick flowers suitable for children?", "They contain small parts and are not suitable for children under 3."],
  ["Can I return something?", "Keepsake flowers can be returned unused within 14 days. Chocolate cannot be returned once delivered unless it arrives damaged. Custom bouquets are made just for you and can only be returned if faulty."],
];

export default function FaqPage() {
  return (
    <>
      <PageIntro eyebrow="Help" title={<>Questions, <em className="font-editorial italic text-burgundy">answered.</em></>} />
      <div className="mx-auto max-w-3xl px-5 pb-32 md:px-0">
        <div className="divide-y divide-charcoal/10 border-y border-charcoal/10">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group py-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-[1.35rem] leading-snug">
                {q}
                <span className="shrink-0 text-xl transition-transform duration-300 group-open:rotate-45" aria-hidden>
                  +
                </span>
              </summary>
              <p className="mt-4 leading-relaxed text-charcoal/70">{a}</p>
            </details>
          ))}
        </div>
        <p className="mt-10 text-charcoal/65">
          Still wondering?{" "}
          <Link href="/contact" className="link-line text-charcoal">
            Write to us
          </Link>
          .
        </p>
      </div>
    </>
  );
}
