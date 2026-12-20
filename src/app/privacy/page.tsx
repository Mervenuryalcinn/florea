import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";
import { Prose } from "@/components/ui/Prose";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy Notice (KVKK)" };

export default function PrivacyPage() {
  return (
    <>
      <PageIntro eyebrow="Legal" title="Privacy notice (KVKK)" lead="Template text — have it reviewed by a lawyer and completed with your company details before launch." />
      <Prose>
        <h2>Data controller</h2>
        <p>[Company name, address and MERSİS number] (“FLORÉA”) processes personal data in line with Law No. 6698 on the Protection of Personal Data (KVKK).</p>
        <h2>What we collect</h2>
        <ul>
          <li>Account data: name, email address, password (stored only as a secure hash by our authentication provider).</li>
          <li>Order data: delivery address, phone number, order contents, card and gift messages.</li>
          <li>Optional data: newsletter consent, subscription preferences, messages you send us.</li>
          <li>Device data: items in your bag and wishlist are kept in your browser’s local storage.</li>
        </ul>
        <p>We never store card numbers or security codes. Online payments will be handled by a licensed payment provider.</p>
        <h2>Why we process it</h2>
        <p>To create and manage your account, make and deliver your order, answer your messages and — only with your consent — send you newsletters.</p>
        <h2>Where it is stored</h2>
        <p>Data is stored with our infrastructure providers (database and authentication: Supabase, EU region; hosting: Vercel). If you use the optional AI photo feature, a description of the flowers in your bag (no personal data) is sent to the image provider.</p>
        <h2>Your rights</h2>
        <p>Under Article 11 of KVKK you may ask what data we hold, ask us to correct or delete it, and object to processing. Write to {siteConfig.supportEmail}.</p>
      </Prose>
    </>
  );
}
