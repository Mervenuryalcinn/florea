import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";
import { Prose } from "@/components/ui/Prose";
import { getT } from "@/lib/i18n/server";

const COPY = {
  en: {
    title: "Sustainability",
    description: "How FLORÉA thinks about long-lasting flowers, materials and packaging.",
    t1: "Beauty that lasts",
    t2: "beyond seasons.",
    lead: "We would rather tell you exactly what we do than make big promises. Here is our honest approach.",
    sections: [
      ["Flowers made to be kept", "Fabric, knitted, glass, brick and chenille flowers don’t wilt. Cared for, they stay with you for years — and can be rearranged, re-gifted or rebuilt. One keepsake bouquet can replace many that would otherwise be thrown away within a week."],
      ["Material transparency", "Every product page names its materials and how to care for them. Where we make a claim about a material or a supplier, we will show the detail behind it. If a detail isn’t listed, we haven’t verified it yet — and you are welcome to ask us."],
      ["Packaging", "We are moving towards packaging that is as considered as what it holds: paper-based wrapping, reusable hat boxes and as little plastic as protection allows. We will publish specifics as each change is made, rather than before."],
      ["Chocolate is different", "Chocolate flowers are food. They are made to be enjoyed, not kept. Each box carries storage advice and a best-before date; please don’t treat them as keepsakes."],
      ["Brick flowers", "Brick flowers are made from durable plastic building elements. They are not biodegradable — which is exactly why we design them to last and to be taken apart and rebuilt instead of thrown away."],
    ],
  },
  tr: {
    title: "Sürdürülebilirlik",
    description: "FLORÉA’nın kalıcı çiçeklere, malzemelere ve ambalaja bakışı.",
    t1: "Mevsimleri aşan",
    t2: "bir güzellik.",
    lead: "Büyük vaatler yerine tam olarak ne yaptığımızı anlatmayı tercih ediyoruz. İşte dürüst yaklaşımımız.",
    sections: [
      ["Saklanmak için yapılan çiçekler", "Kumaş, örgü, cam, brick ve şönil çiçekler solmaz. Özenle bakıldığında yıllarca sizinle kalır; yeniden düzenlenebilir, hediye edilebilir ya da yeniden kurulabilir. Tek bir kalıcı buket, bir hafta içinde atılacak pek çok buketin yerini tutabilir."],
      ["Malzeme şeffaflığı", "Her ürün sayfası malzemelerini ve bakımını yazar. Bir malzeme ya da tedarikçi hakkında bir iddiada bulunduğumuzda, arkasındaki ayrıntıyı da gösteririz. Bir ayrıntı yazılı değilse henüz doğrulamamışızdır — bize sorabilirsiniz."],
      ["Ambalaj", "İçindeki kadar özenli bir ambalaja doğru ilerliyoruz: kâğıt bazlı sargı, yeniden kullanılabilir şapka kutuları ve korumanın izin verdiği kadar az plastik. Ayrıntıları her değişiklik yapıldıkça paylaşacağız, öncesinde değil."],
      ["Çikolata farklıdır", "Çikolata çiçekler yiyecektir; saklanmak için değil, tadını çıkarmak için yapılır. Her kutuda saklama önerisi ve son tüketim tarihi bulunur; lütfen onları hatıra olarak saklamayın."],
      ["Brick çiçekler", "Brick çiçekler dayanıklı plastik yapı parçalarından yapılır. Doğada çözünmezler — biz de tam bu yüzden onları atılmak yerine uzun süre dayanacak, sökülüp yeniden kurulabilecek şekilde tasarlıyoruz."],
    ],
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getT();
  return { title: COPY[locale].title, description: COPY[locale].description };
}

export default async function SustainabilityPage() {
  const { locale } = await getT();
  const c = COPY[locale];
  return (
    <>
      <PageIntro
        eyebrow={c.title}
        title={
          <>
            {c.t1} <em className="font-editorial italic text-forest">{c.t2}</em>
          </>
        }
        lead={c.lead}
      />
      <Prose>
        {c.sections.map(([h, p]) => (
          <section key={h}>
            <h2>{h}</h2>
            <p>{p}</p>
          </section>
        ))}
      </Prose>
    </>
  );
}
