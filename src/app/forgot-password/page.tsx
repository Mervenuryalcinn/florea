"use client";

import Link from "next/link";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { authMessage } from "@/lib/auth-errors";
import { AuthShell, Field, Notice } from "@/components/auth/AuthShell";
import { useT } from "@/lib/i18n/client";

export default function ForgotPasswordPage() {
  const { t } = useT();
  const au = t.auth;
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await supabaseBrowser().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    setBusy(false);
    if (error) return setError(authMessage(error.message, au.errors));
    setDone(true);
  }

  return (
    <AuthShell title={<>{au.reset1} <em className="font-editorial italic text-burgundy">{au.reset2}</em></>} lead={au.resetLead} quote={au.sideQuote}>
      {done ? (
        <div className="space-y-6">
          <Notice tone="success">{au.resetSent(email)}</Notice>
          <Link href="/login" className="btn btn-ghost">
            {au.backToSignIn}
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <Field label={au.email} name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          {error && <Notice tone="error">{error}</Notice>}
          <button type="submit" disabled={busy} className="btn btn-solid w-full justify-center py-4 disabled:opacity-50">
            {busy ? au.sending : au.sendLink}
          </button>
          <p className="text-sm">
            <Link href="/login" className="link-line text-charcoal/70">
              {au.backToSignIn}
            </Link>
          </p>
        </form>
      )}
    </AuthShell>
  );
}
