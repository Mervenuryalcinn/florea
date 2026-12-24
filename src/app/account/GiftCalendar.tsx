"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useT } from "@/lib/i18n/client";
import { Notice } from "@/components/auth/AuthShell";

export type GiftDate = { id: string; label: string; person: string | null; month: number; day: number; remind_days: number };

const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** Days from today until the next occurrence of month/day (Feb 29 falls back to Feb 28 in non-leap years). */
function daysUntil(month: number, day: number) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const at = (y: number) => {
    const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    return new Date(y, month - 1, month === 2 && day === 29 && !leap ? 28 : day);
  };
  let next = at(today.getFullYear());
  if (next < today) next = at(today.getFullYear() + 1);
  return Math.round((next.getTime() - today.getTime()) / 86_400_000);
}

export function GiftCalendar({ initial }: { initial: GiftDate[] }) {
  const { t } = useT();
  const g = t.gifts;
  const [items, setItems] = useState(initial);
  const [form, setForm] = useState({ label: "", person: "", month: 1, day: 1, remind: 7 });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sorted = useMemo(() => [...items].sort((a, b) => daysUntil(a.month, a.day) - daysUntil(b.month, b.day)), [items]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!form.label.trim()) return;
    setBusy(true);
    setError(null);
    const supabase = supabaseBrowser();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setBusy(false);
      return setError(g.error);
    }
    const { data, error } = await supabase
      .from("gift_dates")
      .insert({
        user_id: user.id,
        label: form.label.trim().slice(0, 80),
        person: form.person.trim().slice(0, 80) || null,
        month: form.month,
        day: Math.min(form.day, DAYS_IN_MONTH[form.month - 1]),
        remind_days: form.remind,
      })
      .select("id, label, person, month, day, remind_days")
      .single();
    setBusy(false);
    if (error || !data) return setError(g.error);
    setItems((x) => [...x, data as GiftDate]);
    setForm({ ...form, label: "", person: "" });
  }

  async function remove(id: string) {
    const { error } = await supabaseBrowser().from("gift_dates").delete().eq("id", id);
    if (!error) setItems((x) => x.filter((i) => i.id !== id));
  }

  const select = "w-full rounded-[3px] border border-charcoal/20 bg-ivory px-3 py-3 focus:border-charcoal focus:outline-none";

  return (
    <section aria-labelledby="gifts-title">
      <h2 id="gifts-title" className="font-display text-3xl">
        {g.title}
      </h2>
      <p className="mt-2 text-sm text-charcoal/60">{g.lead}</p>

      {sorted.length === 0 ? (
        <p className="mt-6 text-sm text-charcoal/55">{g.empty}</p>
      ) : (
        <ul className="mt-6 divide-y divide-charcoal/10 border-y border-charcoal/10">
          {sorted.map((i) => {
            const n = daysUntil(i.month, i.day);
            return (
              <li key={i.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div className="flex items-center gap-4">
                  <span className="flex h-12 w-12 flex-col items-center justify-center rounded-[3px] bg-cream text-center leading-none">
                    <span className="font-display text-lg">{i.day}</span>
                    <span className="text-[0.6rem] uppercase tracking-[0.1em] text-charcoal/55">{g.months[i.month - 1].slice(0, 3)}</span>
                  </span>
                  <div>
                    <p className="font-medium">
                      {i.label}
                      {i.person && <span className="font-normal text-charcoal/55"> · {i.person}</span>}
                    </p>
                    <p className="text-xs text-charcoal/55">
                      {g.inDays(n)} · {g.remind}: {g.daysBefore(i.remind_days)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  {n <= 21 && (
                    <Link href="/shop" className="link-line text-xs uppercase tracking-[0.14em]">
                      {t.common.exploreShop}
                    </Link>
                  )}
                  <button type="button" onClick={() => remove(i.id)} className="link-line text-xs uppercase tracking-[0.14em] text-charcoal/55">
                    {t.common.remove}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <form onSubmit={add} className="mt-6 grid gap-4 rounded-[3px] bg-cream p-5 sm:grid-cols-2">
        <div>
          <label htmlFor="gd-label" className="eyebrow mb-2 block text-charcoal/60">
            {g.label}
          </label>
          <input id="gd-label" required maxLength={80} value={form.label} placeholder={g.labelPlaceholder} onChange={(e) => setForm({ ...form, label: e.target.value })} className={select} />
        </div>
        <div>
          <label htmlFor="gd-person" className="eyebrow mb-2 block text-charcoal/60">
            {g.person}
          </label>
          <input id="gd-person" maxLength={80} value={form.person} onChange={(e) => setForm({ ...form, person: e.target.value })} className={select} />
        </div>
        <fieldset className="grid grid-cols-[1fr_5.5rem] gap-2">
          <legend className="eyebrow mb-2 text-charcoal/60">{g.date}</legend>
          <select aria-label={g.month} value={form.month} onChange={(e) => setForm({ ...form, month: Number(e.target.value) })} className={select}>
            {g.months.map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
          <select aria-label={g.day} value={form.day} onChange={(e) => setForm({ ...form, day: Number(e.target.value) })} className={select}>
            {Array.from({ length: DAYS_IN_MONTH[form.month - 1] }, (_, i) => i + 1).map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </fieldset>
        <div>
          <label htmlFor="gd-remind" className="eyebrow mb-2 block text-charcoal/60">
            {g.remind}
          </label>
          <select id="gd-remind" value={form.remind} onChange={(e) => setForm({ ...form, remind: Number(e.target.value) })} className={select}>
            {[1, 3, 7, 14].map((n) => (
              <option key={n} value={n}>
                {g.daysBefore(n)}
              </option>
            ))}
          </select>
        </div>
        {error && (
          <div className="sm:col-span-2">
            <Notice tone="error">{error}</Notice>
          </div>
        )}
        <div className="sm:col-span-2">
          <button type="submit" disabled={busy} className="btn btn-solid disabled:opacity-50">
            {busy ? g.adding : g.add}
          </button>
        </div>
      </form>
    </section>
  );
}
