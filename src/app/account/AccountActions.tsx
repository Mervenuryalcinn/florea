"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Field, Notice } from "@/components/auth/AuthShell";
import { useT } from "@/lib/i18n/client";
import type { Locale } from "@/lib/i18n/config";

export function SignOutButton() {
  const router = useRouter();
  const { t } = useT();
  return (
    <button
      type="button"
      onClick={async () => {
        await supabaseBrowser().auth.signOut();
        router.replace("/");
        router.refresh();
      }}
      className="btn btn-ghost"
    >
      {t.account.signOut}
    </button>
  );
}

export function ProfileForm({ userId, name, phone, birthday, locale }: { userId: string; name: string; phone: string; birthday: string; locale: Locale }) {
  const { t } = useT();
  const a = t.account;
  const [form, setForm] = useState({ name, phone, birthday, locale });
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const today = new Date().toISOString().slice(0, 10);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setStatus("saving");
        const { error } = await supabaseBrowser()
          .from("profiles")
          .update({
            full_name: form.name.trim().slice(0, 80),
            phone: form.phone.trim().slice(0, 40),
            birthday: form.birthday || null,
            locale: form.locale,
            updated_at: new Date().toISOString(),
          })
          .eq("id", userId);
        setStatus(error ? "error" : "saved");
      }}
      className="space-y-5"
    >
      <Field label={a.fullName} name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <Field label={a.phone} name="phone" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      <Field
        label={a.birthday}
        name="birthday"
        type="date"
        max={today}
        min="1900-01-01"
        value={form.birthday}
        onChange={(e) => setForm({ ...form, birthday: e.target.value })}
        hint={a.birthdayHint}
      />
      <div>
        <label htmlFor="pf-locale" className="eyebrow mb-2 block text-charcoal/60">
          {a.language}
        </label>
        <select
          id="pf-locale"
          value={form.locale}
          onChange={(e) => setForm({ ...form, locale: e.target.value as Locale })}
          className="w-full rounded-[3px] border border-charcoal/20 bg-ivory px-4 py-3 focus:border-charcoal focus:outline-none"
        >
          <option value="tr">Türkçe</option>
          <option value="en">English</option>
        </select>
      </div>
      {status === "saved" && <Notice tone="success">{a.savedOk}</Notice>}
      {status === "error" && <Notice tone="error">{a.saveError}</Notice>}
      <button type="submit" disabled={status === "saving"} className="btn btn-solid disabled:opacity-50">
        {status === "saving" ? t.common.saving : a.saveDetails}
      </button>
    </form>
  );
}
