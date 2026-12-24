import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/ui/PageIntro";
import { FREE_SHIPPING_FROM_MINOR, SHIPPING_MINOR, formatPrice } from "@/lib/catalog/pricing";
import { getT } from "@/lib/i18n/server";
import { iyzicoConfigured } from "@/lib/server/iyzico";

function copy(locale: "en" | "tr", paymentOn: boolean) {
  const ship = formatPrice(SHIPPING_MINOR);
  const free = formatPrice(FREE_SHIPPING_FROM_MINOR);
  if (locale === "tr")
    return {
      title: "Sıkça Sorulan Sorular",
      description: "Teslimat, bakım, çikolata saklama, özel buketler, puanlar ve iadeler.",
      eyebrow: "Yardım",
      t1: "Sorular,",
      t2: "yanıtlar.",
      still: "Hâlâ merak ettiğiniz bir şey mi var?",
      write: "Bize yazın",
      faq: [
        ["Bir çiçeği nasıl satın alabilirim?", "Üç şekilde: tek dal olarak, aynı çiçekten 5, 9 veya 15’lik buket olarak ya da hazır karışık buketlerimizden biri olarak. Buket Stüdyosu’nda istediğiniz çiçekleri karıştırabilir veya tek dalları sepete ekleyip bizden tek bir buket olarak bağlamamızı isteyebilirsiniz."],
        ["Buketimin nasıl görüneceğini görebilir miyim?", "Evet. Sepetiniz seçtiğiniz her şeyi tek bir buket olarak 3D gösterir; parmağınızla veya farenizle çevirebilirsiniz. Etkin olduğunda yapay zekâ ile bir fotoğraf izlenimi de oluşturabilirsiniz."],
        ["Ne kadar sürede hazırlanır?", "Her parça siparişe özel yapılır. Üretim süresi her üründe yazar (genellikle 1–10 gün), buna kargo süresi eklenir."],
        ["Kargo ücreti ne kadar?", `Kargo ${ship}; ${free} ve üzeri siparişlerde ücretsiz.`],
        [
          "Nasıl ödeme yaparım?",
          paymentOn
            ? "Siparişinizi verdikten sonra iyzico’nun güvenli ödeme sayfasında kartla ödersiniz. Kart bilgileriniz sitemize hiç ulaşmaz ve saklanmaz."
            : "Online kart ödemesi bağlanıyor. O zamana kadar siparişler “Ödeme bekleniyor” olarak kaydedilir ve üretime başlamadan önce ödemeyi onaylamak için sizinle iletişime geçeriz. Kart bilgileri sitemizde asla saklanmaz.",
        ],
        ["Puanlar ve indirim kodları nasıl çalışır?", "Ödenen her ₺1 için 1 puan kazanırsınız; 100 puan ödemede ₺5 indirim demektir (siparişin en fazla yarısı kadar). Doğum gününüzde hesabınıza 200 puan eklenir. İlk siparişinizde WELCOME10 koduyla %10 indirim alabilirsiniz."],
        ["Siparişimi nasıl takip ederim?", "Hesabım › Siparişler’de her siparişin durumunu görürsünüz. Kargoya verildiğinde kargo firması ve takip numarası aynı sayfada görünür, size de e-posta gönderilir."],
        ["Çikolata çiçekler ne kadar dayanır?", "Çikolata çiçekler yiyecektir. Serin, kuru ve güneş görmeyen bir yerde saklayın ve kutudaki son tüketim tarihinden önce tüketin. Süt içerir, kuruyemiş içerebilir."],
        ["Kumaş, örgü ve şönil çiçeklerin bakımı nasıl yapılır?", "Yumuşak bir fırça veya soğuk ayarda saç kurutma makinesiyle nazikçe tozunu alın; renklerin korunması için doğrudan güçlü güneş ışığından uzak tutun."],
        ["Brick çiçekler çocuklar için uygun mu?", "Küçük parçalar içerir; 3 yaş altı çocuklar için uygun değildir."],
        ["İade edebilir miyim?", "Kalıcı çiçekler kullanılmamış olarak 14 gün içinde iade edilebilir. Çikolata, hasarlı ulaşmadıkça teslimden sonra iade edilemez. Özel buketler size özel yapılır ve yalnızca kusurlu ise iade edilebilir."],
      ],
    };
  return {
    title: "FAQ",
    description: "Delivery, care, chocolate storage, custom bouquets, points and returns.",
    eyebrow: "Help",
    t1: "Questions,",
    t2: "answered.",
    still: "Still wondering?",
    write: "Write to us",
    faq: [
      ["How can I buy a flower?", "Three ways: as a single stem, as a bouquet of 5, 9 or 15 of the same flower, or as one of our ready mixed bouquets. You can also mix any flowers in the Bouquet Studio, or add single stems to your bag and ask us to hand-tie them into one bouquet."],
      ["Can I see what my bouquet will look like?", "Yes. Your bag shows everything you’ve chosen together as one bouquet in 3D, and you can turn it with your finger or mouse. Where it is enabled, you can also create an AI photo impression."],
      ["How long does it take?", "Every piece is made to order. Production time is shown on each product (usually 1–10 days), plus delivery."],
      ["How much is delivery?", `Delivery is ${ship}, and free for orders over ${free}.`],
      [
        "How do I pay?",
        paymentOn
          ? "After placing your order you pay by card on iyzico’s secure payment page. Your card details never reach our site and are never stored."
          : "Online card payment is being connected. Until then, orders are saved as “Awaiting payment” and we contact you to confirm payment before we start making them. No card details are ever stored on our site.",
      ],
      ["How do points and discount codes work?", "You earn 1 point for every ₺1 you pay; 100 points take ₺5 off at checkout (up to half of an order). We add 200 points on your birthday. Use WELCOME10 for 10% off your first order."],
      ["How do I track my order?", "My account › Orders shows the status of every order. Once it ships, the carrier and tracking number appear on the same page and we email you."],
      ["How long do chocolate flowers keep?", "Chocolate flowers are food. Store them somewhere cool and dry, away from sunlight, and enjoy them before the best-before date on the box. They contain milk and may contain nuts."],
      ["How do I care for fabric, knitted and chenille flowers?", "Dust them gently with a soft brush or a cool hairdryer, and keep them out of strong direct sunlight to protect the colours."],
      ["Are brick flowers suitable for children?", "They contain small parts and are not suitable for children under 3."],
      ["Can I return something?", "Keepsake flowers can be returned unused within 14 days. Chocolate cannot be returned once delivered unless it arrives damaged. Custom bouquets are made just for you and can only be returned if faulty."],
    ],
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getT();
  const c = copy(locale, iyzicoConfigured());
  return { title: c.title, description: c.description };
}

export default async function FaqPage() {
  const { locale } = await getT();
  const c = copy(locale, iyzicoConfigured());
  return (
    <>
      <PageIntro eyebrow={c.eyebrow} title={<>{c.t1} <em className="font-editorial italic text-burgundy">{c.t2}</em></>} />
      <div className="mx-auto max-w-3xl px-5 pb-32 md:px-0">
        <div className="divide-y divide-charcoal/10 border-y border-charcoal/10">
          {c.faq.map(([q, a]) => (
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
          {c.still}{" "}
          <Link href="/contact" className="link-line text-charcoal">
            {c.write}
          </Link>
          .
        </p>
      </div>
    </>
  );
}
