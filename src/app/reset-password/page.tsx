"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { authMessage } from "@/lib/auth-errors";
import { AuthShell, Field, Notice } from "@/components/auth/AuthShell";
import { useT } from "@/lib/i18n/client";

export default function ResetPasswordPage() {
  const { t } = useT();
  const au = t.auth;
  const [ready, setReady] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    supabaseBrowser()
      .auth.getUser()
      .then(({ data }) => setReady(Boolean(data.user)));
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) return setError(au.validation.min8);
    if (password !== confirm) return setError(au.mismatch);
    setBusy(true);
    setError(null);
    const { error } = await supabaseBrowser().auth.updateUser({ password });
    setBusy(false);
    if (error) return setError(authMessage(error.message, au.errors));
    setDone(true);
  }

  return (
    <AuthShell title={<>{au.newPass1} <em className="font-editorial italic text-burgundy">{au.newPass2}</em></>} quote={au.sideQuote}>
      {ready === false ? (
        <div className="space-y-6">
          <Notice tone="error">{au.expired}</Notice>
          <Link href="/forgot-password" className="btn btn-solid">
            {au.requestNew}
          </Link>
        </div>
      ) : done ? (
        <div className="space-y-6">
          <Notice tone="success">{au.updated}</Notice>
          <Link href="/account" className="btn btn-solid">
            {au.goAccount}
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <Field label={au.newPassword} name="password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <Field label={au.repeat} name="confirm" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          {error && <Notice tone="error">{error}</Notice>}
          <button type="submit" disabled={busy || ready === null} className="btn btn-solid w-full justify-center py-4 disabled:opacity-50">
            {busy ? t.common.saving : au.savePass}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
