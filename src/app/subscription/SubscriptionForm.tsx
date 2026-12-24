"use client";

import { useState } from "react";
import { z } from "zod";
import { supabaseBrowser } from "@/lib/supabase/client";
import { MATERIALS } from "@/lib/catalog/materials";
import { Field, Notice } from "@/components/auth/AuthShell";
import { useT } from "@/lib/i18n/client";
import { materialText } from "@/lib/catalog/i18n";

const FREQ = ["weekly", "biweekly", "monthly", "quarterly"] as const;
const SIZES = ["petite", "classic", "grand"] as const;

const makeSchema = (emailMsg: string) => z.object({
  email: z.string().trim().email(emailMsg),
  frequency: z.enum(["weekly", "biweekly", "monthly", "quarterly"]),
  material: z.string().min(1),
  palette: z.string().max(60),
  size: z.enum(["petite", "classic", "grand"]),
});

export function SubscriptionForm() {
  const { t, locale } = useT();
  const s = t.subscription;
  const [form, setForm] = useState({ email: "", frequency: "monthly", material: "mixed", palette: s.coloursDefault, size: "classic" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = makeSchema(t.contact.vEmail).safeParse(form);
    if (!parsed.success) return setError(parsed.error.issues[0].message);
    setError(null);
    setStatus("sending");
    const supabase = supabaseBrowser();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { error } = await supabase.from("subscription_requests").insert({ ...parsed.data, user_id: user?.id ?? null });
    setStatus(error ? "error" : "sent");
  }

  if (status === "sent") {
    return (
      <Notice tone="success">
        {s.done}
      </Notice>
    );
  }

  const pill = (active: boolean) => `rounded-[3px] border px-4 py-3 text-left text-sm transition ${active ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/15 hover:border-charcoal/40"}`;

  return (
    <form onSubmit={submit} className="space-y-9">
      <fieldset>
        <legend className="eyebrow mb-3 text-charcoal/60">{s.howOften}</legend>
        <div className="grid grid-cols-2 gap-2">
          {FREQ.map((f) => (
            <button key={f} type="button" aria-pressed={form.frequency === f} onClick={() => setForm({ ...form, frequency: f })} className={pill(form.frequency === f)}>
              {s.freq[f]}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="eyebrow mb-3 text-charcoal/60">{s.material}</legend>
        <div className="flex flex-wrap gap-2">
          {[{ id: "mixed", short: s.surprise }, ...MATERIALS.filter((m) => !m.edible).map((m) => ({ id: m.id, short: materialText(m.id, locale).short }))].map((m) => (
            <button key={m.id} type="button" aria-pressed={form.material === m.id} onClick={() => setForm({ ...form, material: m.id })} className={pill(form.material === m.id)}>
              {m.short}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="eyebrow mb-3 text-charcoal/60">{s.size}</legend>
        <div className="grid grid-cols-3 gap-2">
          {SIZES.map((z) => (
            <button key={z} type="button" aria-pressed={form.size === z} onClick={() => setForm({ ...form, size: z })} className={pill(form.size === z)}>
              <span className="block font-medium">{s.sizes[z][0]}</span>
              <span className="text-xs opacity-70">{s.sizes[z][1]}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <Field label={s.colours} name="palette" value={form.palette} maxLength={60} onChange={(e) => setForm({ ...form, palette: e.target.value })} />
      <Field label={s.email} name="email" type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      {error && <Notice tone="error">{error}</Notice>}
      {status === "error" && <Notice tone="error">{s.error}</Notice>}
      <button type="submit" disabled={status === "sending"} className="btn btn-solid disabled:opacity-50">
        {status === "sending" ? s.sending : s.request}
      </button>
      <p className="text-xs leading-relaxed text-charcoal/55">{s.note}</p>
    </form>
  );
}
