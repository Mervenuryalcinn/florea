import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { getT } from "@/lib/i18n/server";
import { LoginForm } from "./LoginForm";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t.auth.signIn, robots: { index: false } };
}

export default async function LoginPage() {
  const { t } = await getT();
  return (
    <AuthShell
      title={<>{t.auth.welcome1} <em className="font-editorial italic text-burgundy">{t.auth.welcome2}</em></>}
      lead={t.auth.welcomeLead}
      quote={t.auth.sideQuote}
    >
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
