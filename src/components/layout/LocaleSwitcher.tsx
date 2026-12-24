"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { setLocaleCookie, useT } from "@/lib/i18n/client";
import type { Locale } from "@/lib/i18n/config";
import { supabaseBrowser } from "@/lib/supabase/client";

export function LocaleSwitcher({ className = "" }: { className?: string }) {
  const { locale, t } = useT();
  const router = useRouter();
  const [pending, start] = useTransition();

  function choose(l: Locale) {
    if (l === locale) return;
    setLocaleCookie(l);
    // Remember the choice on the account too, so emails arrive in the same language.
    void supabaseBrowser()
      .auth.getUser()
      .then(({ data }) => {
        if (data.user) void supabaseBrowser().from("profiles").update({ locale: l }).eq("id", data.user.id);
      });
    start(() => router.refresh());
  }

  return (
    <div role="group" aria-label={t.header.language} className={`flex items-center text-[0.68rem] uppercase tracking-[0.18em] ${pending ? "opacity-50" : ""} ${className}`}>
      {(["tr", "en"] as const).map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 && <span className="mx-1.5 opacity-40">/</span>}
          <button type="button" onClick={() => choose(l)} aria-pressed={locale === l} className={locale === l ? "font-semibold" : "opacity-55 hover:opacity-100"}>
            {l}
          </button>
        </span>
      ))}
    </div>
  );
}
