"use client";

import Link from "next/link";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useT } from "@/lib/i18n/client";
import { Stars } from "@/components/shop/Reviews";

export type AdminReview = { id: string; product_slug: string; display_name: string; rating: number; title: string | null; body: string; status: "pending" | "approved" | "rejected"; created_at: string };

const TONE = { pending: "bg-[#f6ecd9] text-[#7a5a1f]", approved: "bg-[#e5ede6] text-forest", rejected: "bg-[#eee] text-charcoal/60" };

export function ReviewModeration({ initial }: { initial: AdminReview[] }) {
  const { t, locale } = useT();
  const a = t.admin;
  const [items, setItems] = useState(initial);
  const date = new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-GB", { day: "numeric", month: "short", year: "numeric" });

  async function set(id: string, status: AdminReview["status"]) {
    const { error } = await supabaseBrowser().rpc("admin_set_review_status", { p_id: id, p_status: status });
    if (!error) setItems((x) => x.map((r) => (r.id === id ? { ...r, status } : r)));
  }

  if (items.length === 0) return <p className="mt-8 text-charcoal/60">{a.noReviews}</p>;

  return (
    <ul className="mt-8 divide-y divide-charcoal/10 border-y border-charcoal/10">
      {items.map((r) => (
        <li key={r.id} className="grid gap-4 py-6 md:grid-cols-[1fr_auto]">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <Stars value={r.rating} />
              <Link href={`/shop/${r.product_slug}#reviews`} target="_blank" className="link-line text-sm font-medium">
                {r.product_slug}
              </Link>
              <span className={`rounded-full px-2.5 py-0.5 text-xs ${TONE[r.status]}`}>{a[r.status]}</span>
            </div>
            {r.title && <p className="mt-3 font-medium">{r.title}</p>}
            <p className="mt-1 leading-relaxed text-charcoal/80">{r.body}</p>
            <p className="mt-2 text-xs text-charcoal/50">
              {r.display_name} · {date.format(new Date(r.created_at))}
            </p>
          </div>
          <div className="flex gap-2 md:flex-col">
            {r.status !== "approved" && (
              <button type="button" onClick={() => set(r.id, "approved")} className="btn btn-solid px-4 py-2 text-xs">
                {a.approve}
              </button>
            )}
            {r.status !== "rejected" && (
              <button type="button" onClick={() => set(r.id, "rejected")} className="btn btn-ghost px-4 py-2 text-xs">
                {a.reject}
              </button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
