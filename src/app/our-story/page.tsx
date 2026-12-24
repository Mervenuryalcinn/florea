import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MATERIALS } from "@/lib/catalog/materials";
import { STEM_PRODUCTS, imageFor } from "@/lib/catalog/products";
import { ARTISANS } from "@/lib/catalog/artisans";
import { PageIntro } from "@/components/ui/PageIntro";
import { getT } from "@/lib/i18n/server";
import { ARTISANS_TR, materialText, productName } from "@/lib/catalog/i18n";
import type { Locale } from "@/lib/i18n/config";

const COPY = {
  en: {
    title: "Our Story",
    description: "Every flower has a story — how FLORÉA makes fabric, knitted, glass, chocolate, brick and chenille flowers by hand.",
    eyebrow: "Our story",
    t1: "Every flower has a",
    t2: "story.",
    lead: "FLORÉA began with a simple question: what if the flowers we give could stay? Each material asks for its own craft and its own patience. Here is how they are made.",
    shop: (m: string) => `Shop ${m.toLowerCase()} flowers →`,
    people1: "The people",
    people2: "behind them",
    meet: "Meet the artisans",
  },
  tr: {
    title: "Hikâyemiz",
    description: "Her çiçeğin bir hikâyesi var — FLORÉA kumaş, örgü, cam, çikolata, brick ve şönil çiçekleri elde nasıl yapıyor.",
    eyebrow: "Hikâyemiz",
    t1: "Her çiçeğin bir",
    t2: "hikâyesi var.",
    lead: "FLORÉA basit bir soruyla başladı: Hediye ettiğimiz çiçekler kalıcı olsaydı? Her malzeme kendi zanaatini ve kendi sabrını ister. İşte nasıl yapıldıkları.",
    shop: (m: string) => `${m} çiçekleri keşfet →`,
    people1: "Arkalarındaki",
    people2: "insanlar",
    meet: "Zanaatkârlarla tanışın",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getT();
  return { title: COPY[locale].title, description: COPY[locale].description };
}

const STEPS_TR: Record<string, string[]> = {
  fabric: ["Dokusu ve parlaklığı için ipek, saten ve kadife seçimi", "Her yaprağı elde kesmek", "Isıtılmış aletlerle şekillendirmek", "Yaprakları telli bir sapın etrafına katmanlamak"],
  knitted: ["İplikleri ton ve dokuya göre eşleştirmek", "Her yaprağı ayrı ayrı örmek", "Kenarları örerken şekillendirmek", "Dikip çiçeği sabitlemek"],
  glass: ["Camı alevde yumuşatmak", "Her yaprağı çekip kıvırmak", "Cam sıcakken yaprakları birleştirmek", "Dayanıklılık için yavaşça tavlamak"],
  chocolate: ["Net kırılma ve parlaklık için temperlemek", "Yaprakları şekillendirmek", "Gülü elde birleştirmek", "Yenilebilir altınla süslemek"],
  brick: ["Yapıyı tasarlamak", "Sağlamlığını test etmek", "Plakaları ve eğimli parçaları birleştirmek", "Her parçayı tek tek kontrol etmek"],
  chenille: ["Şönil renklerini seçmek", "Her yaprağı ilmek ilmek kıvırmak", "Yaprakları sapa sarmak", "Kabartıp şekil vermek"],
};

const STEPS: Record<string, string[]> = {
  fabric: ["Choosing silk, satin and velvet for hand and sheen", "Cutting each petal by hand", "Shaping with heated tools", "Layering petals around a wired stem"],
  knitted: ["Matching yarns in tone and texture", "Knitting every petal separately", "Shaping edges as they grow", "Stitching and setting the bloom"],
  glass: ["Softening glass in the flame", "Drawing and curving each petal", "Joining petals while the glass is warm", "Annealing slowly for strength"],
  chocolate: ["Tempering for snap and shine", "Forming petals", "Assembling the rose by hand", "Gilding with edible gold"],
  brick: ["Designing the build", "Testing for strength", "Assembling plates and slopes", "Checking every stud"],
  chenille: ["Choosing chenille colours", "Looping each petal", "Twisting petals onto the stem", "Fluffing and shaping"],
};

export default async function OurStoryPage() {
  const { locale } = await getT();
  const c = COPY[locale];
  const steps = (id: string, l: Locale) => (l === "tr" ? STEPS_TR[id] : STEPS[id]);
  return (
    <>
      <PageIntro
        eyebrow={c.eyebrow}
        title={
          <>
            {c.t1} <em className="font-editorial italic text-burgundy">{c.t2}</em>
          </>
        }
        lead={c.lead}
      />
      <div className="mx-auto max-w-[1600px] space-y-4 px-5 pb-24 md:px-10">
        {MATERIALS.map((m, i) => {
          const sample = STEM_PRODUCTS.find((p) => p.material === m.id)!;
          const mt = materialText(m.id, locale);
          return (
            <section key={m.id} className={`grid items-center gap-10 rounded-[3px] p-6 md:grid-cols-2 md:p-12 ${m.ink === "light" ? "bg-forest text-ivory" : "bg-cream"}`}>
              <div className={i % 2 ? "md:order-2" : ""}>
                <p className="eyebrow opacity-60">0{i + 1}</p>
                <h2 className="mt-3 font-display text-[clamp(2.2rem,4vw,3.6rem)] leading-none">{mt.name}</h2>
                <p className="mt-5 max-w-md text-[1.02rem] leading-relaxed opacity-80">{mt.description}</p>
                <ol className="mt-8 space-y-3">
                  {steps(m.id, locale).map((s, k) => (
                    <li key={s} className="flex gap-4">
                      <span className="font-editorial text-xl italic text-champagne">{k + 1}</span>
                      <span className="pt-1 text-sm opacity-85">{s}</span>
                    </li>
                  ))}
                </ol>
                <Link href={`/shop?material=${m.id}`} className="link-line eyebrow mt-8 inline-block">
                  {c.shop(mt.short)}
                </Link>
              </div>
              <div className="relative aspect-[4/5] overflow-hidden rounded-[3px] bg-[#efe8de]">
                <Image src={imageFor(sample)} alt={productName(sample.slug, sample.name, locale)} fill sizes="(min-width:768px) 45vw, 100vw" className="object-contain p-[8%]" />
              </div>
            </section>
          );
        })}
      </div>
      <section className="bg-ivory px-5 pb-32 md:px-10">
        <div className="mx-auto max-w-[1600px]">
          <h2 className="font-display text-[clamp(2.2rem,4vw,3.6rem)]">
            {c.people1} <em className="font-editorial italic text-burgundy">{c.people2}</em>
          </h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {ARTISANS.map((a0) => ({ ...a0, ...(locale === "tr" ? ARTISANS_TR[a0.slug] : {}) })).map((a) => (
              <li key={a.slug} className="rounded-[3px] bg-cream p-6">
                <p className="eyebrow text-charcoal/50">{a.title}</p>
                <p className="mt-3 font-display text-2xl">{a.name}</p>
                <p className="mt-3 font-editorial text-lg italic leading-snug text-charcoal/70">“{a.quote}”</p>
              </li>
            ))}
          </ul>
          <Link href="/artisans" className="btn btn-ghost mt-10">
            {c.meet}
          </Link>
        </div>
      </section>
    </>
  );
}
