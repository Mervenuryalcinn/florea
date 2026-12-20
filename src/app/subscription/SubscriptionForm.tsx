"use client";

import { useState } from "react";
import { z } from "zod";
import { supabaseBrowser } from "@/lib/supabase/client";
import { MATERIALS } from "@/lib/catalog/materials";
import { Field, Notice } from "@/components/auth/AuthShell";

const FREQ = [
  { key: "weekly", name: "Every week" },
  { key: "biweekly", name: "Every two weeks" },
  { key: "monthly", name: "Every month" },
  { key: "quarterly", name: "Every three months" },
] as const;
const SIZES = [
  { key: "petite", name: "Petite", note: "3–5 stems" },
  { key: "classic", name: "Classic", note: "7–9 stems" },
  { key: "grand", name: "Grand", note: "13–15 stems" },
] as const;

const schema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  frequency: z.enum(["weekly", "biweekly", "monthly", "quarterly"]),
  material: z.string().min(1),
  palette: z.string().max(60),
  size: z.enum(["petite", "classic", "grand"]),
});

export function SubscriptionForm() {
  const [form, setForm] = useState({ email: "", frequency: "monthly", material: "mixed", palette: "Soft pinks & ivory", size: "classic" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = schema.safeParse(form);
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
        You’re on the list. We’ll email you a proposal for your first delivery — nothing is charged and no recurring payment starts until you
        explicitly confirm it.
      </Notice>
    );
  }

  const pill = (active: boolean) => `rounded-[3px] border px-4 py-3 text-left text-sm transition ${active ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/15 hover:border-charcoal/40"}`;

  return (
    <form onSubmit={submit} className="space-y-9">
      <fieldset>
        <legend className="eyebrow mb-3 text-charcoal/60">How often</legend>
        <div className="grid grid-cols-2 gap-2">
          {FREQ.map((f) => (
            <button key={f.key} type="button" aria-pressed={form.frequency === f.key} onClick={() => setForm({ ...form, frequency: f.key })} className={pill(form.frequency === f.key)}>
              {f.name}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="eyebrow mb-3 text-charcoal/60">Material</legend>
        <div className="flex flex-wrap gap-2">
          {[{ id: "mixed", short: "Surprise me" }, ...MATERIALS.filter((m) => !m.edible)].map((m) => (
            <button key={m.id} type="button" aria-pressed={form.material === m.id} onClick={() => setForm({ ...form, material: m.id })} className={pill(form.material === m.id)}>
              {m.short}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="eyebrow mb-3 text-charcoal/60">Size</legend>
        <div className="grid grid-cols-3 gap-2">
          {SIZES.map((s) => (
            <button key={s.key} type="button" aria-pressed={form.size === s.key} onClick={() => setForm({ ...form, size: s.key })} className={pill(form.size === s.key)}>
              <span className="block font-medium">{s.name}</span>
              <span className="text-xs opacity-70">{s.note}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <Field label="Preferred colours" name="palette" value={form.palette} maxLength={60} onChange={(e) => setForm({ ...form, palette: e.target.value })} />
      <Field label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      {error && <Notice tone="error">{error}</Notice>}
      {status === "error" && <Notice tone="error">Something went wrong. Please try again.</Notice>}
      <button type="submit" disabled={status === "sending"} className="btn btn-solid disabled:opacity-50">
        {status === "sending" ? "Sending…" : "Request my subscription"}
      </button>
      <p className="text-xs leading-relaxed text-charcoal/55">This is a request, not a payment. Recurring billing only starts after you confirm it explicitly. You can pause or cancel any time.</p>
    </form>
  );
}
