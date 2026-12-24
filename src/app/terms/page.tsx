import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";
import { Prose } from "@/components/ui/Prose";
import { getT } from "@/lib/i18n/server";

const COPY = {
  en: {
    eyebrow: "Legal",
    title: "Terms & conditions",
    lead: "Template text — have it reviewed by a lawyer (distance sales contract and pre-information form) before launch.",
    sections: [
      ["Orders", "Orders are made to order by hand. An order is confirmed once payment is received; until then it is shown as “Awaiting payment”."],
      ["Prices and payment", "Prices include VAT and are confirmed by our server when you place the order. Delivery charges, discounts and points are shown before you pay. Card payments are taken on the secure page of our licensed payment provider."],
      ["Discount codes and points", "Discount codes have their own conditions (such as first order only or a minimum basket) and cannot be exchanged for cash. Points are earned on paid orders, can be used in steps of 100 (100 points = ₺5) up to half of an order, and are reversed if an order is cancelled. We may change the rewards programme with notice."],
      ["Reviews", "Only customers who have bought a product can review it. Reviews are checked before they are published; we don’t publish reviews that are unlawful, offensive or unrelated to the product."],
      ["Handmade variation", "Each piece is handmade, so small differences in colour and shape from the photos and 3D previews are part of its character. AI photo impressions are illustrations only."],
      ["Withdrawal and returns", "Keepsake products may be returned unused within 14 days of delivery. Personalised products and food (chocolate) are excluded from the right of withdrawal, except when faulty."],
      ["Chocolate", "Chocolate products are food, contain milk and may contain nuts. Follow the storage advice and best-before date on the box."],
    ],
  },
  tr: {
    eyebrow: "Yasal",
    title: "Kullanım ve satış koşulları",
    lead: "Şablon metindir — yayına almadan önce bir avukata kontrol ettirin (mesafeli satış sözleşmesi ve ön bilgilendirme formu).",
    sections: [
      ["Siparişler", "Siparişler siparişe özel olarak elde yapılır. Sipariş, ödeme alındığında onaylanır; o zamana kadar “Ödeme bekleniyor” olarak görünür."],
      ["Fiyatlar ve ödeme", "Fiyatlara KDV dahildir ve sipariş verdiğinizde sunucumuz tarafından onaylanır. Kargo ücreti, indirimler ve puanlar ödemeden önce gösterilir. Kartla ödemeler lisanslı ödeme kuruluşumuzun güvenli sayfasında alınır."],
      ["İndirim kodları ve puanlar", "İndirim kodlarının kendi koşulları vardır (yalnızca ilk sipariş veya en az sepet tutarı gibi) ve nakde çevrilemez. Puanlar ödenmiş siparişlerden kazanılır, 100’lük adımlarla (100 puan = ₺5) siparişin en fazla yarısı kadar kullanılabilir ve sipariş iptal edilirse geri alınır. Sadakat programında bildirimle değişiklik yapabiliriz."],
      ["Yorumlar", "Bir ürünü yalnızca satın alan müşteriler değerlendirebilir. Yorumlar yayınlanmadan önce kontrol edilir; hukuka aykırı, saldırgan veya ürünle ilgisiz yorumlar yayınlanmaz."],
      ["El yapımı farklılıklar", "Her parça elde yapıldığı için fotoğraflardan ve 3D önizlemelerden küçük renk ve şekil farkları onun karakterinin parçasıdır. Yapay zekâ fotoğraf izlenimleri yalnızca temsilidir."],
      ["Cayma ve iade", "Kalıcı ürünler, teslimden itibaren 14 gün içinde kullanılmamış olarak iade edilebilir. Kişiye özel ürünler ve gıda (çikolata), kusurlu olmadıkça cayma hakkı kapsamı dışındadır."],
      ["Çikolata", "Çikolata ürünler gıdadır, süt içerir ve kuruyemiş içerebilir. Kutudaki saklama önerisine ve son tüketim tarihine uyun."],
    ],
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getT();
  return { title: COPY[locale].title };
}

export default async function TermsPage() {
  const { locale } = await getT();
  const c = COPY[locale];
  return (
    <>
      <PageIntro eyebrow={c.eyebrow} title={c.title} lead={c.lead} />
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
