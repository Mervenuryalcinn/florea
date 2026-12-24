"use client";

import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useT } from "@/lib/i18n/client";
import { formatPrice } from "@/lib/catalog/pricing";
import { Notice } from "@/components/auth/AuthShell";

export type AdminCoupon = {
  code: string;
  kind: "percent" | "fixed" | "free_shipping";
  value: number;
  min_order_minor: number;
  max_uses: number | null;
  uses: number;
  first_order_only: boolean;
  expires_at: string | null;
  active: boolean;
  description: string | null;
};

const EMPTY = { code: "", kind: "percent" as AdminCoupon["kind"], value: "10", minOrder: "", maxUses: "", firstOnly: false, expires: "" };

export function CouponManager({ initial }: { initial: AdminCoupon[] }) {
  const { t, locale } = useT();
  const a = t.admin;
  const [items, setItems] = useState(initial);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const input = "w-full rounded-[3px] border border-charcoal/20 bg-ivory px-3 py-2.5 text-sm focus:border-charcoal focus:outline-none";
  const date = new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-GB", { day: "numeric", month: "short", year: "numeric" });

  function describe(c: AdminCoupon) {
    if (c.kind === "percent") return `%${c.value}`;
    if (c.kind === "fixed") return formatPrice(c.value);
    return a.kinds.free_shipping;
  }

  async function create(e: React.FormEvent) {
    e.preventDefault();
    const code = form.code.trim().toUpperCase();
    const raw = Number(form.value.replace(",", "."));
    const value = form.kind === "percent" ? Math.round(raw) : form.kind === "fixed" ? Math.round(raw * 100) : 0;
    const ok =
      /^[A-Z0-9_-]{3,30}$/.test(code) &&
      (form.kind === "free_shipping" || (Number.isFinite(value) && value > 0 && (form.kind !== "percent" || value <= 90)));
    if (!ok) return setError(a.couponError);
    setBusy(true);
    setError(null);
    const row = {
      code,
      kind: form.kind,
      value,
      min_order_minor: form.minOrder ? Math.round(Number(form.minOrder.replace(",", ".")) * 100) || 0 : 0,
      max_uses: form.maxUses ? Math.max(1, Math.round(Number(form.maxUses))) || null : null,
      first_order_only: form.firstOnly,
      expires_at: form.expires ? new Date(`${form.expires}T23:59:59+03:00`).toISOString() : null,
      active: true,
    };
    const { data, error } = await supabaseBrowser()
      .from("coupons")
      .insert(row)
      .select("code, kind, value, min_order_minor, max_uses, uses, first_order_only, expires_at, active, description")
      .single();
    setBusy(false);
    if (error || !data) return setError(a.couponError);
    setItems((x) => [data as AdminCoupon, ...x]);
    setForm(EMPTY);
  }

  async function toggle(c: AdminCoupon) {
    const { error } = await supabaseBrowser().from("coupons").update({ active: !c.active }).eq("code", c.code);
    if (!error) setItems((x) => x.map((i) => (i.code === c.code ? { ...i, active: !c.active } : i)));
  }

  return (
    <div className="mt-8 grid gap-10 xl:grid-cols-[1.6fr_1fr]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] text-left text-sm">
          <thead className="eyebrow text-charcoal/50">
            <tr className="border-b border-charcoal/10">
              <th className="py-3 font-normal">{a.code}</th>
              <th className="py-3 font-normal">{a.value}</th>
              <th className="py-3 font-normal">{a.minOrder}</th>
              <th className="py-3 font-normal">{a.uses}</th>
              <th className="py-3 font-normal">{a.expires}</th>
              <th className="py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal/10">
            {items.map((c) => (
              <tr key={c.code} className={c.active ? "" : "text-charcoal/40"}>
                <td className="py-3">
                  <span className="font-mono font-medium tracking-wide">{c.code}</span>
                  {c.first_order_only && <span className="block text-xs text-charcoal/50">{a.firstOnly}</span>}
                </td>
                <td className="py-3">{describe(c)}</td>
                <td className="py-3">{c.min_order_minor ? formatPrice(c.min_order_minor) : "—"}</td>
                <td className="py-3">
                  {c.uses}
                  {c.max_uses ? ` / ${c.max_uses}` : ""}
                </td>
                <td className="py-3">{c.expires_at ? date.format(new Date(c.expires_at)) : "—"}</td>
                <td className="py-3 text-right">
                  <button type="button" onClick={() => toggle(c)} className="link-line text-xs uppercase tracking-[0.12em]">
                    {c.active ? a.deactivate : a.activate}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form onSubmit={create} className="space-y-4 rounded-[3px] bg-cream p-6 xl:self-start">
        <h2 className="font-display text-2xl">{a.newCoupon}</h2>
        <div>
          <label htmlFor="cp-code" className="eyebrow mb-2 block text-charcoal/60">
            {a.code}
          </label>
          <input id="cp-code" value={form.code} maxLength={30} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className={`${input} font-mono uppercase`} placeholder="SPRING15" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="cp-kind" className="eyebrow mb-2 block text-charcoal/60">
              {a.kind}
            </label>
            <select id="cp-kind" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as AdminCoupon["kind"] })} className={input}>
              {(["percent", "fixed", "free_shipping"] as const).map((k) => (
                <option key={k} value={k}>
                  {a.kinds[k]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="cp-value" className="eyebrow mb-2 block text-charcoal/60">
              {a.value}
            </label>
            <input id="cp-value" inputMode="decimal" disabled={form.kind === "free_shipping"} value={form.kind === "free_shipping" ? "" : form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} className={`${input} disabled:opacity-40`} />
          </div>
          <div>
            <label htmlFor="cp-min" className="eyebrow mb-2 block text-charcoal/60">
              {a.minOrder}
            </label>
            <input id="cp-min" inputMode="decimal" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: e.target.value })} className={input} />
          </div>
          <div>
            <label htmlFor="cp-max" className="eyebrow mb-2 block text-charcoal/60">
              {a.maxUses}
            </label>
            <input id="cp-max" inputMode="numeric" value={form.maxUses} placeholder="∞" onChange={(e) => setForm({ ...form, maxUses: e.target.value })} className={input} />
          </div>
        </div>
        <div>
          <label htmlFor="cp-exp" className="eyebrow mb-2 block text-charcoal/60">
            {a.expires}
          </label>
          <input id="cp-exp" type="date" value={form.expires} onChange={(e) => setForm({ ...form, expires: e.target.value })} className={input} />
        </div>
        <label className="flex items-center gap-2.5 text-sm">
          <input type="checkbox" checked={form.firstOnly} onChange={(e) => setForm({ ...form, firstOnly: e.target.checked })} className="accent-[#252321]" />
          {a.firstOnly}
        </label>
        {error && <Notice tone="error">{error}</Notice>}
        <button type="submit" disabled={busy} className="btn btn-solid w-full justify-center disabled:opacity-50">
          {a.create}
        </button>
      </form>
    </div>
  );
}
