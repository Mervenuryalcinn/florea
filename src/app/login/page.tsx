import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function LoginPage() {
  return (
    <AuthShell title={<>Welcome <em className="font-editorial italic text-burgundy">back.</em></>} lead="Sign in to see your orders, saved flowers and checkout faster.">
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
