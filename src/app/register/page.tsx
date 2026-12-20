import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "./RegisterForm";

export const metadata: Metadata = { title: "Create account", robots: { index: false } };

export default function RegisterPage() {
  return (
    <AuthShell title={<>Join <em className="font-editorial italic text-burgundy">FLORÉA.</em></>} lead="Save your favourite flowers, track orders and check out in seconds.">
      <Suspense>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
