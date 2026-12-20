"use client";

import Link from "next/link";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { authMessage } from "@/lib/auth-errors";
import { AuthShell, Field, Notice } from "@/components/auth/AuthShell";

export default function ForgotPasswordPage() {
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
    if (error) return setError(authMessage(error.message));
    setDone(true);
  }

  return (
    <AuthShell title={<>Reset your <em className="font-editorial italic text-burgundy">password.</em></>} lead="Enter your email and we’ll send you a link to choose a new password.">
      {done ? (
        <div className="space-y-6">
          <Notice tone="success">If an account exists for {email}, a reset link is on its way. It expires after one hour.</Notice>
          <Link href="/login" className="btn btn-ghost">
            Back to sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <Field label="Email" name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          {error && <Notice tone="error">{error}</Notice>}
          <button type="submit" disabled={busy} className="btn btn-solid w-full justify-center py-4 disabled:opacity-50">
            {busy ? "Sending…" : "Send reset link"}
          </button>
          <p className="text-sm">
            <Link href="/login" className="link-line text-charcoal/70">
              Back to sign in
            </Link>
          </p>
        </form>
      )}
    </AuthShell>
  );
}
