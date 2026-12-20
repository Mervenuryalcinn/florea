"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { z } from "zod";
import { supabaseBrowser } from "@/lib/supabase/client";
import { authMessage, safeNext } from "@/lib/auth-errors";
import { Field, Notice } from "@/components/auth/AuthShell";
import { Divider, GoogleButton } from "@/components/auth/GoogleButton";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z
    .string()
    .min(8, "Use at least 8 characters.")
    .regex(/[A-Za-z]/, "Include at least one letter.")
    .regex(/[0-9]/, "Include at least one number."),
  kvkk: z.literal(true, { message: "Please accept the privacy notice to continue." }),
});

export function RegisterForm() {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [form, setForm] = useState({ name: "", email: "", password: "", kvkk: false, marketing: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = schema.safeParse(form);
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
        data: { full_name: parsed.data.name, marketing_consent: form.marketing },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    setBusy(false);
    if (error) return setError(authMessage(error.message));
    // Supabase returns a user with no identities when the email is already registered.
    if (data.user && data.user.identities?.length === 0) return setError(authMessage("already registered"));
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
          Almost there! We’ve sent a confirmation link to <strong>{form.email}</strong>. Open it to activate your account.
        </Notice>
        <p className="text-sm text-charcoal/60">Can’t find it? Check your spam folder, or wait a minute before trying again.</p>
        <Link href="/login" className="btn btn-ghost">
          Back to sign in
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
        <Field label="Full name" name="name" autoComplete="name" value={form.name} onChange={set("name")} error={errors.name} />
        <Field label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={set("email")} error={errors.email} />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={set("password")}
          error={errors.password}
          hint="At least 8 characters, with a letter and a number."
        />
        <label className="flex cursor-pointer items-start gap-3 text-sm text-charcoal/75">
          <input type="checkbox" checked={form.kvkk} onChange={set("kvkk")} className="mt-1 accent-[#252321]" />
          <span>
            I have read the{" "}
            <Link href="/privacy" className="link-line text-charcoal" target="_blank">
              privacy notice (KVKK)
            </Link>{" "}
            and agree to the{" "}
            <Link href="/terms" className="link-line text-charcoal" target="_blank">
              terms
            </Link>
            .
          </span>
        </label>
        {errors.kvkk && <p className="-mt-3 text-xs text-burgundy">{errors.kvkk}</p>}
        <label className="flex cursor-pointer items-start gap-3 text-sm text-charcoal/75">
          <input type="checkbox" checked={form.marketing} onChange={set("marketing")} className="mt-1 accent-[#252321]" />
          <span>Send me occasional letters about new collections (optional).</span>
        </label>
        {error && <Notice tone="error">{error}</Notice>}
        <button type="submit" disabled={busy} className="btn btn-solid w-full justify-center py-4 disabled:opacity-50">
          {busy ? "Creating your account…" : "Create account"}
        </button>
      </form>
      <p className="mt-8 text-sm text-charcoal/65">
        Already have an account?{" "}
        <Link href="/login" className="link-line text-charcoal">
          Sign in
        </Link>
      </p>
    </div>
  );
}
