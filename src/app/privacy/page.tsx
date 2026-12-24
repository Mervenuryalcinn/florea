import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";
import { Prose } from "@/components/ui/Prose";
import { siteConfig } from "@/lib/site";
import { getT } from "@/lib/i18n/server";

type Block = { h: string; p?: string[]; ul?: string[] };

const COPY: Record<"en" | "tr", { eyebrow: string; title: string; lead: string; blocks: Block[] }> = {
  en: {
    eyebrow: "Legal",
    title: "Privacy notice (KVKK)",
    lead: "Template text — have it reviewed by a lawyer and completed with your company details before launch.",
    blocks: [
      { h: "Data controller", p: ["[Company name, address and MERSİS number] (“FLORÉA”) processes personal data in line with Law No. 6698 on the Protection of Personal Data (KVKK)."] },
      {
        h: "What we collect",
        ul: [
          "Account data: name, email address, password (stored only as a secure hash by our authentication provider), and — if you add them — phone number, birthday and preferred language.",
          "Order data: delivery address, phone number, order contents, card and gift messages, discount codes and points used, payment status and shipping tracking details.",
          "Optional data: newsletter consent, subscription preferences, gift-calendar dates, product reviews and messages you send us.",
          "Device data: items in your bag and wishlist and your language choice are kept in your browser.",
        ],
        p: ["We never store card numbers or security codes. Online payments are handled on the secure page of our licensed payment provider (iyzico), which receives the card details directly."],
      },
      { h: "Why we process it", p: ["To create and manage your account, make and deliver your order, take payment, run the rewards programme, send order and reminder emails you asked for, answer your messages and — only with your consent — send you newsletters."] },
      {
        h: "Where it is stored and who receives it",
        p: [
          "Database and authentication: Supabase (EU region). Hosting: Vercel. Payment: iyzico (name, email, phone, address and order amount are shared to process the payment). Email delivery: Resend. Shipping: the carrier delivering your order receives the recipient’s name, address and phone. If you use the optional AI photo feature, a description of the flowers in your bag (no personal data) is sent to the image provider.",
        ],
      },
      { h: "Your rights", p: [`Under Article 11 of KVKK you may ask what data we hold, ask us to correct or delete it, and object to processing. Write to ${siteConfig.supportEmail}.`] },
    ],
  },
  tr: {
    eyebrow: "Yasal",
    title: "KVKK Aydınlatma Metni",
    lead: "Şablon metindir — yayına almadan önce bir avukata kontrol ettirip şirket bilgilerinizle tamamlayın.",
    blocks: [
      { h: "Veri sorumlusu", p: ["[Şirket unvanı, adresi ve MERSİS numarası] (“FLORÉA”), kişisel verileri 6698 sayılı Kişisel Verilerin Korunması Kanunu’na (KVKK) uygun olarak işler."] },
      {
        h: "Hangi verileri topluyoruz",
        ul: [
          "Hesap verileri: ad, e-posta adresi, şifre (kimlik doğrulama sağlayıcımız tarafından yalnızca güvenli özet olarak saklanır) ve eklerseniz telefon, doğum günü ve dil tercihi.",
          "Sipariş verileri: teslimat adresi, telefon, sipariş içeriği, kart ve hediye notları, kullanılan indirim kodu ve puanlar, ödeme durumu ve kargo takip bilgileri.",
          "İsteğe bağlı veriler: bülten izni, abonelik tercihleri, hediye takvimi tarihleri, ürün yorumları ve bize gönderdiğiniz mesajlar.",
          "Cihaz verileri: sepetiniz, favorileriniz ve dil seçiminiz tarayıcınızda saklanır.",
        ],
        p: ["Kart numarası veya güvenlik kodu asla saklamayız. Online ödemeler lisanslı ödeme kuruluşumuzun (iyzico) güvenli sayfasında alınır; kart bilgileri doğrudan ona iletilir."],
      },
      { h: "Neden işliyoruz", p: ["Hesabınızı oluşturmak ve yönetmek, siparişinizi hazırlayıp teslim etmek, ödemeyi almak, sadakat programını yürütmek, istediğiniz sipariş ve hatırlatma e-postalarını göndermek, mesajlarınızı yanıtlamak ve — yalnızca izninizle — bülten göndermek için."] },
      {
        h: "Nerede saklanır ve kimlere aktarılır",
        p: [
          "Veritabanı ve kimlik doğrulama: Supabase (AB bölgesi). Barındırma: Vercel. Ödeme: iyzico (ödemenin yapılabilmesi için ad, e-posta, telefon, adres ve sipariş tutarı paylaşılır). E-posta gönderimi: Resend. Kargo: siparişinizi teslim eden kargo firması alıcının adını, adresini ve telefonunu alır. İsteğe bağlı yapay zekâ fotoğraf özelliğini kullanırsanız sepetinizdeki çiçeklerin tarifi (kişisel veri içermez) görsel sağlayıcısına gönderilir.",
        ],
      },
      { h: "Haklarınız", p: [`KVKK’nın 11. maddesi uyarınca hangi verilerinizi tuttuğumuzu öğrenebilir, düzeltilmesini veya silinmesini isteyebilir ve işlenmesine itiraz edebilirsiniz. ${siteConfig.supportEmail} adresine yazın.`] },
    ],
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getT();
  return { title: COPY[locale].title };
}

export default async function PrivacyPage() {
  const { locale } = await getT();
  const c = COPY[locale];
  return (
    <>
      <PageIntro eyebrow={c.eyebrow} title={c.title} lead={c.lead} />
      <Prose>
        {c.blocks.map((b) => (
          <section key={b.h}>
            <h2>{b.h}</h2>
            {b.ul && (
              <ul>
                {b.ul.map((li) => (
                  <li key={li}>{li}</li>
                ))}
              </ul>
            )}
            {b.p?.map((p) => <p key={p}>{p}</p>)}
          </section>
        ))}
      </Prose>
    </>
  );
}
