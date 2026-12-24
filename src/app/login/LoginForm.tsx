"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { authMessage, safeNext } from "@/lib/auth-errors";
import { Field, Notice } from "@/components/auth/AuthShell";
import { Divider, GoogleButton } from "@/components/auth/GoogleButton";
import { useT } from "@/lib/i18n/client";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const { t } = useT();
  const au = t.auth;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(params.get("error") ? au.callbackError : null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await supabaseBrowser().auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) return setError(authMessage(error.message, au.errors));
    router.replace(next);
    router.refresh();
  }

  return (
    <div>
      <GoogleButton next={next} onError={setError} />
      <Divider />
      <form onSubmit={submit} className="space-y-5">
        <Field label={au.email} name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field
          label={au.password}
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <div className="flex justify-end">
          <Link href="/forgot-password" className="link-line text-sm text-charcoal/70">
            {au.forgot}
          </Link>
        </div>
        {error && <Notice tone="error">{error}</Notice>}
        <button type="submit" disabled={busy} className="btn btn-solid w-full justify-center py-4 disabled:opacity-50">
          {busy ? au.signingIn : au.signIn}
        </button>
      </form>
      <p className="mt-8 text-sm text-charcoal/65">
        {au.newHere}{" "}
        <Link href={`/register${next !== "/account" ? `?next=${encodeURIComponent(next)}` : ""}`} className="link-line text-charcoal">
          {au.create}
        </Link>
      </p>
    </div>
  );
}
