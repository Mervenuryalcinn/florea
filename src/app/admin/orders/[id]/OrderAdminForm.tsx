"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useT } from "@/lib/i18n/client";
import { CARRIERS, ORDER_STATUSES } from "@/lib/orders";
import { Notice } from "@/components/auth/AuthShell";

export function OrderAdminForm(props: { id: string; status: string; carrier: string; tracking: string; trackingUrl: string }) {
  const router = useRouter();
  const { t } = useT();
  const a = t.admin;
  const [form, setForm] = useState({ status: props.status, carrier: props.carrier, tracking: props.tracking, trackingUrl: props.trackingUrl });
  const [state, setState] = useState<{ kind: "idle" | "saving" | "ok" | "error"; msg?: string }>({ kind: "idle" });
  const input = "w-full rounded-[3px] border border-charcoal/20 bg-ivory px-3.5 py-2.5 text-sm focus:border-charcoal focus:outline-none";

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setState({ kind: "saving" });
    const res = await fetch(`/api/admin/orders/${props.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, carrier: form.carrier.trim(), tracking: form.tracking.trim(), trackingUrl: form.trackingUrl.trim() }),
    });
    const json = (await res.json().catch(() => ({}))) as { ok?: boolean; emailed?: boolean; emailConfigured?: boolean };
    if (!res.ok || !json.ok) return setState({ kind: "error", msg: a.updateError });
    const changedStatus = form.status !== props.status && ["paid", "shipped", "delivered", "cancelled"].includes(form.status);
    setState({ kind: "ok", msg: json.emailed ? `${a.updated} ${a.emailSent}` : changedStatus && !json.emailConfigured ? a.emailSkipped : a.updated });
    router.refresh();
  }

  return (
    <form onSubmit={save} className="mt-5 space-y-4">
      <div>
        <label htmlFor="ao-status" className="eyebrow mb-2 block text-charcoal/60">
          {a.status}
        </label>
        <select id="ao-status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={input}>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {t.order.statuses[s]}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="ao-carrier" className="eyebrow mb-2 block text-charcoal/60">
          {a.carrier}
        </label>
        <input id="ao-carrier" list="carriers" value={form.carrier} maxLength={40} placeholder={a.carrierPlaceholder} onChange={(e) => setForm({ ...form, carrier: e.target.value })} className={input} />
        <datalist id="carriers">
          {CARRIERS.map((c) => (
            <option key={c.key} value={c.key} />
          ))}
        </datalist>
      </div>
      <div>
        <label htmlFor="ao-tracking" className="eyebrow mb-2 block text-charcoal/60">
          {a.trackingNumber}
        </label>
        <input id="ao-tracking" value={form.tracking} maxLength={60} onChange={(e) => setForm({ ...form, tracking: e.target.value })} className={input} />
      </div>
      <div>
        <label htmlFor="ao-url" className="eyebrow mb-2 block text-charcoal/60">
          {a.trackingUrl}
        </label>
        <input id="ao-url" type="url" value={form.trackingUrl} maxLength={300} placeholder="https://" onChange={(e) => setForm({ ...form, trackingUrl: e.target.value })} className={input} />
      </div>
      <p className="text-xs leading-relaxed text-charcoal/55">{a.notifyNote}</p>
      {state.kind === "ok" && <Notice tone="success">{state.msg}</Notice>}
      {state.kind === "error" && <Notice tone="error">{state.msg}</Notice>}
      <button type="submit" disabled={state.kind === "saving"} className="btn btn-solid w-full justify-center disabled:opacity-50">
        {state.kind === "saving" ? t.common.saving : a.updateOrder}
      </button>
    </form>
  );
}
