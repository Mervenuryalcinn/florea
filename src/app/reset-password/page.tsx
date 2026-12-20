"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { authMessage } from "@/lib/auth-errors";
import { AuthShell, Field, Notice } from "@/components/auth/AuthShell";

export default function ResetPasswordPage() {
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
    if (password.length < 8) return setError("Use at least 8 characters.");
    if (password !== confirm) return setError("The two passwords don’t match.");
    setBusy(true);
    setError(null);
    const { error } = await supabaseBrowser().auth.updateUser({ password });
    setBusy(false);
    if (error) return setError(authMessage(error.message));
    setDone(true);
  }

  return (
    <AuthShell title={<>Choose a new <em className="font-editorial italic text-burgundy">password.</em></>}>
      {ready === false ? (
        <div className="space-y-6">
          <Notice tone="error">This reset link has expired or was already used. Please request a new one.</Notice>
          <Link href="/forgot-password" className="btn btn-solid">
            Request a new link
          </Link>
        </div>
      ) : done ? (
        <div className="space-y-6">
          <Notice tone="success">Your password has been updated.</Notice>
          <Link href="/account" className="btn btn-solid">
            Go to my account
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <Field label="New password" name="password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <Field label="Repeat password" name="confirm" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          {error && <Notice tone="error">{error}</Notice>}
          <button type="submit" disabled={busy || ready === null} className="btn btn-solid w-full justify-center py-4 disabled:opacity-50">
            {busy ? "Saving…" : "Save new password"}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
