"use client";

import Link from "next/link";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useT } from "@/lib/i18n/client";
import { refreshLive } from "@/lib/store/live";

export type AdminProduct = { slug: string; name: string; material: string; kind: string; price_minor: number; stock: number | null; active: boolean };

function Row({ p }: { p: AdminProduct }) {
  const { t } = useT();
  const a = t.admin;
  const [price, setPrice] = useState((p.price_minor / 100).toFixed(2));
  const [stock, setStock] = useState(p.stock === null ? "" : String(p.stock));
  const [active, setActive] = useState(p.active);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [base, setBase] = useState({ price_minor: p.price_minor, stock: p.stock, active: p.active });
  const priceMinor = Math.round(Number(price.replace(",", ".")) * 100);
  const stockNum = stock.trim() === "" ? null : Number(stock);
  const valid = Number.isFinite(priceMinor) && priceMinor > 0 && (stockNum === null || (Number.isInteger(stockNum) && stockNum >= 0));
  const dirty = priceMinor !== base.price_minor || stockNum !== base.stock || active !== base.active;
  const input = "rounded-[3px] border border-charcoal/20 bg-ivory px-2.5 py-1.5 text-sm focus:border-charcoal focus:outline-none";

  async function save() {
    if (!valid) return;
    setState("saving");
    const { error } = await supabaseBrowser()
      .from("products")
      .update({ price_minor: priceMinor, stock: stockNum, active, updated_at: new Date().toISOString() })
      .eq("slug", p.slug);
    if (error) return setState("error");
    setBase({ price_minor: priceMinor, stock: stockNum, active });
    setState("saved");
    refreshLive();
  }

  return (
    <tr className={active ? "" : "text-charcoal/45"}>
      <td className="py-3 pr-3">
        <Link href={`/shop/${p.slug}`} className="link-line font-medium" target="_blank">
          {p.name}
        </Link>
        <span className="block text-xs text-charcoal/50">
          {p.material} · {p.kind}
        </span>
      </td>
      <td className="py-3 pr-3">
        <input aria-label={`${a.price} — ${p.name}`} inputMode="decimal" value={price} onChange={(e) => { setPrice(e.target.value); setState("idle"); }} className={`${input} w-28`} />
      </td>
      <td className="py-3 pr-3">
        <input aria-label={`${a.stock} — ${p.name}`} inputMode="numeric" value={stock} placeholder="∞" onChange={(e) => { setStock(e.target.value); setState("idle"); }} className={`${input} w-20`} />
      </td>
      <td className="py-3 pr-3">
        <input type="checkbox" aria-label={`${a.active} — ${p.name}`} checked={active} onChange={(e) => { setActive(e.target.checked); setState("idle"); }} className="h-4 w-4 accent-[#252321]" />
      </td>
      <td className="py-3 text-right">
        {state === "saved" && !dirty ? (
          <span className="text-xs text-forest">{a.savedRow}</span>
        ) : (
          <button type="button" onClick={save} disabled={!dirty || !valid || state === "saving"} className="btn btn-ghost px-4 py-1.5 text-xs disabled:opacity-30">
            {state === "saving" ? "…" : a.saveRow}
          </button>
        )}
        {state === "error" && <span className="block text-xs text-burgundy">{a.updateError}</span>}
      </td>
    </tr>
  );
}

export function ProductsTable({ initial }: { initial: AdminProduct[] }) {
  const { t } = useT();
  const a = t.admin;
  return (
    <div className="mt-8 overflow-x-auto">
      <table className="w-full min-w-[680px] text-left text-sm">
        <thead className="eyebrow text-charcoal/50">
          <tr className="border-b border-charcoal/10">
            <th className="py-3 font-normal">{a.product}</th>
            <th className="py-3 font-normal">{a.price}</th>
            <th className="py-3 font-normal">
              {a.stock} <span className="normal-case tracking-normal text-charcoal/40">({a.stockHint})</span>
            </th>
            <th className="py-3 font-normal">{a.active}</th>
            <th className="py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-charcoal/10">
          {initial.map((p) => (
            <Row key={p.slug} p={p} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
