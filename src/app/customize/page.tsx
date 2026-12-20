import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";
import { BouquetStudio } from "./Studio";

export const metadata: Metadata = {
  title: "Bouquet Studio",
  description: "Mix fabric, knitted, glass, chocolate, brick and chenille flowers into your own bouquet and see it in 3D as you build it.",
};

export default function CustomizePage() {
  return (
    <>
      <PageIntro
        eyebrow="Bouquet studio"
        title={
          <>
            Compose your <em className="font-editorial italic text-burgundy">own</em> bouquet.
          </>
        }
        lead="Mix any of our flowers and colours, choose the wrapping and ribbon, and watch your bouquet take shape in 3D. Drag the preview to turn it."
      />
      <BouquetStudio />
    </>
  );
}
