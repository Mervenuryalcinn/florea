import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { getT } from "@/lib/i18n/server";
import { RegisterForm } from "./RegisterForm";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t.auth.create, robots: { index: false } };
}

export default async function RegisterPage() {
  const { t } = await getT();
  return (
    <AuthShell
      title={<>{t.auth.join1} <em className="font-editorial italic text-burgundy">{t.auth.join2}</em></>}
      lead={t.auth.joinLead}
      quote={t.auth.sideQuote}
    >
      <Suspense>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
