import "server-only";
import { formatPrice } from "@/lib/catalog/pricing";
import { siteConfig } from "@/lib/site";

/**
 * Transactional email through Resend (https://resend.com). When RESEND_API_KEY
 * is not set, emails are skipped (and logged) — nothing pretends to send.
 */
export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

async function send(to: string, subject: string, html: string) {
  if (!emailConfigured()) {
    console.info(`[email skipped — not configured] ${subject} → ${to}`);
    return false;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], subject, html }),
  });
  if (!res.ok) console.error("Email failed", res.status, await res.text().catch(() => ""));
  return res.ok;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function layout(title: string, body: string, cta?: { href: string; label: string }) {
  return `<!doctype html><html><body style="margin:0;background:#F8F5F0;font-family:Helvetica,Arial,sans-serif;color:#252321">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:40px 16px">
<table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:4px">
<tr><td style="padding:36px 40px 8px;text-align:center;font-family:Georgia,serif;font-size:26px;letter-spacing:8px">FLORÉA</td></tr>
<tr><td style="padding:0 40px;text-align:center;font-family:Georgia,serif;font-style:italic;color:#8a847d;font-size:14px">Flowers Beyond Time</td></tr>
<tr><td style="padding:32px 40px 8px;font-family:Georgia,serif;font-size:24px;line-height:1.3">${title}</td></tr>
<tr><td style="padding:8px 40px 24px;font-size:15px;line-height:1.6;color:#4a4643">${body}</td></tr>
${cta ? `<tr><td style="padding:0 40px 36px"><a href="${cta.href}" style="display:inline-block;background:#252321;color:#F8F5F0;text-decoration:none;padding:14px 26px;border-radius:999px;font-size:12px;letter-spacing:2px;text-transform:uppercase">${cta.label}</a></td></tr>` : ""}
<tr><td style="padding:20px 40px;border-top:1px solid #eee;font-size:12px;color:#8a847d">${esc(siteConfig.supportEmail)} · ${esc(siteConfig.url.replace(/^https?:\/\//, ""))}</td></tr>
</table></td></tr></table></body></html>`;
}

type Lang = "tr" | "en";
const L = (lang: string | null | undefined): Lang => (lang === "tr" ? "tr" : "en");

export async function sendOrderReceived(o: { email: string; locale: string; id: string; number: string; totalMinor: number; paymentEnabled: boolean }) {
  const tr = L(o.locale) === "tr";
  const link = `${siteConfig.url}/account/orders/${o.id}`;
  return send(
    o.email,
    tr ? `Siparişin alındı · ${o.number}` : `We’ve received your order · ${o.number}`,
    layout(
      tr ? "Siparişin için teşekkürler." : "Thank you for your order.",
      tr
        ? `Sipariş numaran <b>${esc(o.number)}</b>, toplam <b>${formatPrice(o.totalMinor)}</b>.<br><br>${
            o.paymentEnabled ? "Ödemeni tamamladığında zanaatkârlarımız siparişine başlayacak." : "Ödemeyi onaylamak için seninle iletişime geçeceğiz."
          }`
        : `Your order number is <b>${esc(o.number)}</b>, total <b>${formatPrice(o.totalMinor)}</b>.<br><br>${
            o.paymentEnabled ? "Once your payment is complete, our artisans will begin." : "We’ll contact you to confirm payment."
          }`,
      { href: link, label: tr ? "Siparişi görüntüle" : "View order" },
    ),
  );
}

export async function sendStatusEmail(o: {
  email: string;
  locale: string;
  id: string;
  number: string;
  status: string;
  carrier?: string | null;
  trackingNumber?: string | null;
  trackingUrl?: string | null;
  points?: number;
}) {
  const tr = L(o.locale) === "tr";
  const link = `${siteConfig.url}/account/orders/${o.id}`;
  const view = { href: link, label: tr ? "Siparişi görüntüle" : "View order" };
  if (o.status === "paid") {
    return send(
      o.email,
      tr ? `Ödemen alındı · ${o.number}` : `Payment received · ${o.number}`,
      layout(
        tr ? "Ödemen alındı." : "Payment received.",
        tr
          ? `Zanaatkârlarımız <b>${esc(o.number)}</b> numaralı siparişine başlıyor.${o.points ? ` Bu siparişle <b>${o.points} puan</b> kazandın.` : ""}`
          : `Our artisans are starting on order <b>${esc(o.number)}</b>.${o.points ? ` You’ve earned <b>${o.points} points</b> with this order.` : ""}`,
        view,
      ),
    );
  }
  if (o.status === "shipped") {
    const track = [o.carrier && esc(o.carrier), o.trackingNumber && `${tr ? "Takip no" : "Tracking"}: <b>${esc(o.trackingNumber)}</b>`]
      .filter(Boolean)
      .join("<br>");
    return send(
      o.email,
      tr ? `Siparişin yola çıktı · ${o.number}` : `Your order is on its way · ${o.number}`,
      layout(
        tr ? "Siparişin kargoya verildi." : "Your order has shipped.",
        `${tr ? "Çiçeklerin yolda." : "Your flowers are on their way."}${track ? `<br><br>${track}` : ""}`,
        o.trackingUrl ? { href: o.trackingUrl, label: tr ? "Kargonu takip et" : "Track parcel" } : view,
      ),
    );
  }
  if (o.status === "delivered") {
    return send(
      o.email,
      tr ? `Teslim edildi · ${o.number}` : `Delivered · ${o.number}`,
      layout(
        tr ? "Çiçeklerin teslim edildi." : "Your flowers have arrived.",
        tr ? "Umarız çok beğenirsin. Ürünü değerlendirmek istersen sipariş sayfandan yorum yazabilirsin." : "We hope you love them. You can leave a review from your order page.",
        view,
      ),
    );
  }
  if (o.status === "cancelled") {
    return send(
      o.email,
      tr ? `Siparişin iptal edildi · ${o.number}` : `Order cancelled · ${o.number}`,
      layout(
        tr ? "Siparişin iptal edildi." : "Your order has been cancelled.",
        tr ? "Sorun olduğunu düşünüyorsan bu e-postayı yanıtlayarak bize yazabilirsin. Kullandığın puanlar hesabına iade edildi." : "If you think this is a mistake, just reply to this email. Any points you used have been returned.",
        view,
      ),
    );
  }
  return false;
}

export async function sendReminder(r: {
  email: string;
  locale: string;
  kind: "gift" | "birthday";
  fullName?: string | null;
  label?: string | null;
  person?: string | null;
  daysLeft?: number;
}) {
  const tr = L(r.locale) === "tr";
  const name = r.fullName?.split(" ")[0];
  if (r.kind === "birthday") {
    return send(
      r.email,
      tr ? "İyi ki doğdun! 200 puan hediyemiz 🎁" : "Happy birthday! 200 points from us 🎁",
      layout(
        tr ? `İyi ki doğdun${name ? `, ${esc(name)}` : ""}!` : `Happy birthday${name ? `, ${esc(name)}` : ""}!`,
        tr ? "Hesabına <b>200 puan</b> ekledik. Bir sonraki siparişinde kullanabilirsin." : "We’ve added <b>200 points</b> to your account to use on your next order.",
        { href: `${siteConfig.url}/shop`, label: tr ? "Mağazaya git" : "Visit the shop" },
      ),
    );
  }
  const what = `${esc(r.label ?? "")}${r.person ? ` — ${esc(r.person)}` : ""}`;
  return send(
    r.email,
    tr ? `Hatırlatma: ${r.label} ${r.daysLeft} gün sonra` : `Reminder: ${r.label} is in ${r.daysLeft} days`,
    layout(
      tr ? "Yaklaşan bir özel gün var." : "A special day is coming up.",
      tr
        ? `<b>${what}</b> ${r.daysLeft} gün sonra. Sipariş üzerine el yapımı olduğu için şimdi sipariş vermek iyi bir zaman.`
        : `<b>${what}</b> is in ${r.daysLeft} days. Our pieces are made to order, so now is a good time.`,
      { href: `${siteConfig.url}/shop`, label: tr ? "Hediye seç" : "Choose a gift" },
    ),
  );
}
