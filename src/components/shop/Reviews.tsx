"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useT } from "@/lib/i18n/client";
import { intlLocale } from "@/lib/i18n/config";
import { useUser } from "@/lib/store/auth";
import { Notice } from "@/components/auth/AuthShell";

type Review = { id: string; display_name: string; rating: number; title: string | null; body: string; created_at: string };

export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex" aria-hidden>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" className={i <= Math.round(value) ? "text-champagne" : "text-charcoal/15"}>
          <path fill="currentColor" d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" />
        </svg>
      ))}
    </span>
  );
}

/** Verified-buyer reviews: anyone can read approved reviews; only customers with a paid order can write one. */
export function Reviews({ slug }: { slug: string }) {
  const { t, locale } = useT();
  const r = t.reviews;
  const user = useUser();
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [eligibility, setEligibility] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabaseBrowser()
      .from("reviews")
      .select("id, display_name, rating, title, body, created_at")
      .eq("product_slug", slug)
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(30)
      .then(({ data }) => setReviews((data as Review[]) ?? []));
  }, [slug]);

  useEffect(() => {
    if (user === undefined) return;
    if (!user) return setEligibility("sign_in");
    supabaseBrowser()
      .rpc("can_review", { p_slug: slug })
      .then(({ data }) => setEligibility((data as string) ?? "not_purchased"));
  }, [user, slug]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!rating) return setError(r.needRating);
    if (body.trim().length < 10) return setError(r.needBody);
    setError(null);
    setStatus("sending");
    const { error } = await supabaseBrowser().rpc("submit_review", { p_slug: slug, p_rating: rating, p_title: title, p_body: body.trim() });
    setStatus(error ? "error" : "sent");
    if (!error) setEligibility("reviewed");
  }

  const avg = reviews && reviews.length ? reviews.reduce((s, x) => s + x.rating, 0) / reviews.length : 0;
  const date = new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "long", year: "numeric" });

  return (
    <section id="reviews" className="mt-24 scroll-mt-28 border-t border-charcoal/10 pt-14" aria-labelledby="reviews-title">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <h2 id="reviews-title" className="font-display text-[clamp(2rem,3.4vw,3rem)]">
            {r.title}
          </h2>
          {reviews && reviews.length > 0 && (
            <div className="mt-4 flex items-center gap-3">
              <span className="font-display text-4xl">{avg.toFixed(1)}</span>
              <div>
                <Stars value={avg} size={18} />
                <p className="text-sm text-charcoal/55">{r.basedOn(reviews.length)}</p>
              </div>
            </div>
          )}

          <div className="mt-8 rounded-[3px] bg-cream p-6">
            <p className="font-display text-xl">{r.write}</p>
            {eligibility === "sign_in" && (
              <p className="mt-3 text-sm text-charcoal/65">
                <Link href={`/login?next=/shop/${slug}%23reviews`} className="link-line text-charcoal">
                  {t.auth.signIn}
                </Link>{" "}
                — {r.signIn}
              </p>
            )}
            {eligibility === "not_purchased" && <p className="mt-3 text-sm text-charcoal/65">{r.notPurchased}</p>}
            {eligibility === "reviewed" && status !== "sent" && <p className="mt-3 text-sm text-charcoal/65">{r.reviewed}</p>}
            {status === "sent" && (
              <div className="mt-3">
                <Notice tone="success">{r.thanks}</Notice>
              </div>
            )}
            {eligibility === "eligible" && status !== "sent" && (
              <form onSubmit={submit} className="mt-4 space-y-4">
                <fieldset>
                  <legend className="eyebrow mb-2 text-charcoal/60">{r.rating}</legend>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <button key={i} type="button" aria-label={r.stars(i)} aria-pressed={rating === i} onClick={() => setRating(i)} className="p-0.5">
                        <svg width="28" height="28" viewBox="0 0 24 24" className={i <= rating ? "text-champagne" : "text-charcoal/20 hover:text-champagne/60"}>
                          <path fill="currentColor" d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" />
                        </svg>
                      </button>
                    ))}
                  </div>
                </fieldset>
                <div>
                  <label htmlFor="rv-title" className="eyebrow mb-2 block text-charcoal/60">
                    {r.titleLabel}
                  </label>
                  <input id="rv-title" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-[3px] border border-charcoal/20 bg-ivory px-4 py-3 focus:border-charcoal focus:outline-none" />
                </div>
                <div>
                  <label htmlFor="rv-body" className="eyebrow mb-2 block text-charcoal/60">
                    {r.body}
                  </label>
                  <textarea id="rv-body" rows={4} value={body} maxLength={2000} onChange={(e) => setBody(e.target.value)} className="w-full rounded-[3px] border border-charcoal/20 bg-ivory px-4 py-3 focus:border-charcoal focus:outline-none" />
                  <p className="mt-1 text-xs text-charcoal/50">{r.bodyHint}</p>
                </div>
                {error && <Notice tone="error">{error}</Notice>}
                {status === "error" && <Notice tone="error">{r.error}</Notice>}
                <button type="submit" disabled={status === "sending"} className="btn btn-solid disabled:opacity-50">
                  {status === "sending" ? r.submitting : r.submit}
                </button>
              </form>
            )}
          </div>
        </div>

        <div>
          {reviews === null ? null : reviews.length === 0 ? (
            <p className="text-charcoal/60">{r.none}</p>
          ) : (
            <ul className="divide-y divide-charcoal/10">
              {reviews.map((rv) => (
                <li key={rv.id} className="py-6 first:pt-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <Stars value={rv.rating} />
                    {rv.title && <p className="font-medium">{rv.title}</p>}
                  </div>
                  <p className="mt-3 leading-relaxed text-charcoal/80">{rv.body}</p>
                  <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-charcoal/55">
                    <span>{rv.display_name}</span>·<span>{date.format(new Date(rv.created_at))}</span>·
                    <span className="inline-flex items-center gap-1 text-forest">✓ {r.verified}</span>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
