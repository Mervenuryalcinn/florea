"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { z } from "zod";
import { supabaseBrowser } from "@/lib/supabase/client";
import { authMessage, safeNext } from "@/lib/auth-errors";
import { Field, Notice } from "@/components/auth/AuthShell";
import { Divider, GoogleButton } from "@/components/auth/GoogleButton";
import { useT } from "@/lib/i18n/client";
import type { Dict } from "@/lib/i18n/dict";

const makeSchema = (v: Dict["auth"]["validation"]) =>
  z.object({
    name: z.string().trim().min(2, v.name).max(80),
    email: z.string().trim().email(v.email),
    password: z.string().min(8, v.min8).regex(/[A-Za-z]/, v.letter).regex(/[0-9]/, v.number),
    kvkk: z.literal(true, { message: v.kvkk }),
  });

export function RegisterForm() {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const { t, locale } = useT();
  const au = t.auth;
  const [form, setForm] = useState({ name: "", email: "", password: "", kvkk: false, marketing: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = makeSchema(au.validation).safeParse(form);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])));
      return;
    }
    setErrors({});
    setBusy(true);
    setError(null);
    const { data, error } = await supabaseBrowser().auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: { full_name: parsed.data.name, marketing_consent: form.marketing, locale },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    setBusy(false);
    if (error) return setError(authMessage(error.message, au.errors));
    // Supabase returns a user with no identities when the email is already registered.
    if (data.user && data.user.identities?.length === 0) return setError(au.errors.exists);
    if (data.session) {
      window.location.assign(next);
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <div className="space-y-6">
        <Notice tone="success">
          {au.sent(form.email)}
        </Notice>
        <p className="text-sm text-charcoal/60">{au.sentHint}</p>
        <Link href="/login" className="btn btn-ghost">
          {au.backToSignIn}
        </Link>
      </div>
    );
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  return (
    <div>
      <GoogleButton next={next} onError={setError} />
      <Divider />
      <form onSubmit={submit} className="space-y-5" noValidate>
        <Field label={au.fullName} name="name" autoComplete="name" value={form.name} onChange={set("name")} error={errors.name} />
        <Field label={au.email} name="email" type="email" autoComplete="email" value={form.email} onChange={set("email")} error={errors.email} />
        <Field
          label={au.password}
          name="password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={set("password")}
          error={errors.password}
          hint={au.passwordHint}
        />
        <label className="flex cursor-pointer items-start gap-3 text-sm text-charcoal/75">
          <input type="checkbox" checked={form.kvkk} onChange={set("kvkk")} className="mt-1 accent-[#252321]" />
          <span>
            {au.kvkk1}{" "}
            <Link href="/privacy" className="link-line text-charcoal" target="_blank">
              {au.kvkk2}
            </Link>{" "}
            {au.kvkk3}{" "}
            <Link href="/terms" className="link-line text-charcoal" target="_blank">
              {au.kvkk4}
            </Link>
            .
          </span>
        </label>
        {errors.kvkk && <p className="-mt-3 text-xs text-burgundy">{errors.kvkk}</p>}
        <label className="flex cursor-pointer items-start gap-3 text-sm text-charcoal/75">
          <input type="checkbox" checked={form.marketing} onChange={set("marketing")} className="mt-1 accent-[#252321]" />
          <span>{au.marketing}</span>
        </label>
        {error && <Notice tone="error">{error}</Notice>}
        <button type="submit" disabled={busy} className="btn btn-solid w-full justify-center py-4 disabled:opacity-50">
          {busy ? au.creating : au.createBtn}
        </button>
      </form>
      <p className="mt-8 text-sm text-charcoal/65">
        {au.haveAccount}{" "}
        <Link href="/login" className="link-line text-charcoal">
          {au.signIn}
        </Link>
      </p>
    </div>
  );
}
