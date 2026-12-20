import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";
import { Prose } from "@/components/ui/Prose";

export const metadata: Metadata = { title: "Sustainability", description: "How FLORÉA thinks about long-lasting flowers, materials and packaging." };

export default function SustainabilityPage() {
  return (
    <>
      <PageIntro
        eyebrow="Sustainability"
        title={
          <>
            Beauty that lasts <em className="font-editorial italic text-forest">beyond seasons.</em>
          </>
        }
        lead="We would rather tell you exactly what we do than make big promises. Here is our honest approach."
      />
      <Prose>
        <h2>Flowers made to be kept</h2>
        <p>
          Fabric, knitted, glass, brick and chenille flowers don’t wilt. Cared for, they stay with you for years — and can be rearranged,
          re-gifted or rebuilt. One keepsake bouquet can replace many that would otherwise be thrown away within a week.
        </p>
        <h2>Material transparency</h2>
        <p>
          Every product page names its materials and how to care for them. Where we make a claim about a material or a supplier, we will show the
          detail behind it. If a detail isn’t listed, we haven’t verified it yet — and you are welcome to ask us.
        </p>
        <h2>Packaging</h2>
        <p>
          We are moving towards packaging that is as considered as what it holds: paper-based wrapping, reusable hat boxes and as little plastic
          as protection allows. We will publish specifics as each change is made, rather than before.
        </p>
        <h2>Chocolate is different</h2>
        <p>
          <strong>Chocolate flowers are food.</strong> They are made to be enjoyed, not kept. Each box carries storage advice and a best-before
          date; please don’t treat them as keepsakes.
        </p>
        <h2>Brick flowers</h2>
        <p>
          Brick flowers are made from durable plastic building elements. They are not biodegradable — which is exactly why we design them to last
          and to be taken apart and rebuilt instead of thrown away.
        </p>
      </Prose>
    </>
  );
}
