import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";
import { getT } from "@/lib/i18n/server";
import { BouquetStudio } from "./Studio";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t.studio.eyebrow, description: t.studio.lead };
}

export default async function CustomizePage() {
  const { t } = await getT();
  const st = t.studio;
  return (
    <>
      <PageIntro
        eyebrow={st.eyebrow}
        title={
          <>
            {st.title1} <em className="font-editorial italic text-burgundy">{st.title2}</em> {st.title3}
          </>
        }
        lead={st.lead}
      />
      <BouquetStudio />
    </>
  );
}
