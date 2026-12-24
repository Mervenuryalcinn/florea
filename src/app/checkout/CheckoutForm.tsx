"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { supabaseBrowser } from "@/lib/supabase/client";
import { cart, checkoutPayload, totals, unitPrice, useCart, tieFee } from "@/lib/store/cart";
import { PRODUCT_BY_SLUG } from "@/lib/catalog/products";
import { FREE_SHIPPING_FROM_MINOR, SHIPPING_MINOR, formatPrice } from "@/lib/catalog/pricing";
import { productName } from "@/lib/catalog/i18n";
import { pointsValue, redeemablePoints } from "@/lib/loyalty";
import { useT } from "@/lib/i18n/client";
import type { Dict } from "@/lib/i18n/dict";
import { Field, Notice } from "@/components/auth/AuthShell";

function addressSchema(v: Dict["checkout"]["validation"]) {
  return z.object({
    fullName: z.string().trim().min(3, v.fullName).max(120),
    phone: z
      .string()
      .trim()
      .regex(/^[+0-9 ()-]{10,20}$/, v.phone),
    line1: z.string().trim().min(5, v.line1).max(200),
    line2: z.string().trim().max(200).optional(),
    district: z.string().trim().min(2, v.district).max(80),
    city: z.string().trim().min(2, v.city).max(80),
    postalCode: z.string().trim().max(12).optional(),
  });
}
type Address = z.infer<ReturnType<typeof addressSchema>>;
type Coupon = { code: string; discount: number; freeShipping: boolean };

function couponError(code: string, c: Dict["checkout"]) {
  if (code.startsWith("min_order:")) return c.couponErrors.min_order(formatPrice(Number(code.split(":")[1]) || 0));
  return c.couponErrors[code as Exclude<keyof Dict["checkout"]["couponErrors"], "min_order">] ?? c.couponErrors.invalid;
}

export function CheckoutForm() {
  const router = useRouter();
  const { t: d, locale } = useT();
  const c = d.checkout;
  const state = useCart();
  const base = totals(state);
  const [form, setForm] = useState<Address>({ fullName: "", phone: "", line1: "", line2: "", district: "", city: "", postalCode: "" });
  const [saveDefault, setSaveDefault] = useState(true);
  const [giftNote, setGiftNote] = useState("");
  const [card, setCard] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [paymentEnabled, setPaymentEnabled] = useState(false);

  const [codeInput, setCodeInput] = useState("");
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const [balance, setBalance] = useState(0);
  const [usePoints, setUsePoints] = useState(false);

  useEffect(() => {
    const supabase = supabaseBrowser();
    supabase
      .from("profiles")
      .select("full_name, phone, default_address")
      .maybeSingle()
      .then(({ data }) => {
        if (!data) return;
        const saved = (data.default_address ?? {}) as Partial<Address>;
        setForm((f) => ({ ...f, fullName: saved.fullName || data.full_name || "", phone: saved.phone || data.phone || "", ...saved }));
      });
    supabase.rpc("my_loyalty").then(({ data }) => setBalance((data as { balance?: number } | null)?.balance ?? 0));
    fetch("/api/payments/status")
      .then((r) => r.json())
      .then((s: { enabled?: boolean }) => setPaymentEnabled(Boolean(s.enabled)))
      .catch(() => setPaymentEnabled(false));
  }, []);

  // Re-check the coupon whenever the bag changes (a minimum order may no longer be met).
  useEffect(() => {
    if (!coupon) return;
    supabaseBrowser()
      .rpc("preview_coupon", { p_code: coupon.code, p_subtotal: base.subtotal })
      .then(({ data }) => {
        const r = data as { ok: boolean; error?: string; discount_minor?: number; free_shipping?: boolean } | null;
        if (!r?.ok) {
          setCoupon(null);
          setCouponMsg(couponError(r?.error ?? "invalid", c));
        } else if (r.discount_minor !== coupon.discount) {
          setCoupon({ ...coupon, discount: r.discount_minor ?? 0, freeShipping: Boolean(r.free_shipping) });
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base.subtotal]);

  const sums = useMemo(() => {
    const discount = coupon?.discount ?? 0;
    const afterDiscount = Math.max(0, base.subtotal - discount);
    const shipping = coupon?.freeShipping || afterDiscount >= FREE_SHIPPING_FROM_MINOR ? 0 : SHIPPING_MINOR;
    const maxPoints = redeemablePoints(balance, afterDiscount);
    const points = usePoints ? maxPoints : 0;
    const pointsDiscount = pointsValue(points);
    return { discount, shipping, maxPoints, points, pointsDiscount, total: afterDiscount - pointsDiscount + shipping };
  }, [base.subtotal, coupon, balance, usePoints]);

  async function applyCoupon() {
    const code = codeInput.trim().toUpperCase();
    if (!code) return;
    setChecking(true);
    setCouponMsg(null);
    const { data } = await supabaseBrowser().rpc("preview_coupon", { p_code: code, p_subtotal: base.subtotal });
    setChecking(false);
    const r = data as { ok: boolean; error?: string; code?: string; discount_minor?: number; free_shipping?: boolean } | null;
    if (!r?.ok) return setCouponMsg(couponError(r?.error ?? "invalid", c));
    setCoupon({ code: r.code ?? code, discount: r.discount_minor ?? 0, freeShipping: Boolean(r.free_shipping) });
    setCodeInput("");
  }

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    const parsed = addressSchema(c.validation).safeParse(form);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])));
      return;
    }
    setErrors({});
    setBusy(true);
    setError(null);
    const supabase = supabaseBrowser();
    const { data, error } = await supabase.rpc("place_order", {
      p_items: checkoutPayload(state),
      p_address: parsed.data,
      p_gift_note: giftNote.trim() || null,
      p_card_message: card.trim() || null,
      p_coupon: coupon?.code ?? null,
      p_points: sums.points,
      p_locale: locale,
    });
    if (error || !data) {
      setBusy(false);
      const msg = error?.message ?? "";
      const key = (Object.keys(c.errors) as (keyof Dict["checkout"]["errors"])[]).find((k) => k !== "generic" && msg.includes(k));
      setError(msg.startsWith("coupon_") ? couponError(msg.slice(7), c) : key ? c.errors[key] : c.errors.generic);
      return;
    }
    const orderId = data as string;
    if (saveDefault) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) await supabase.from("profiles").update({ default_address: parsed.data, phone: parsed.data.phone, updated_at: new Date().toISOString() }).eq("id", user.id);
    }
    cart.clear();
    // Order-received email (best effort — never blocks the order).
    fetch("/api/orders/notify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId }) }).catch(() => {});

    if (paymentEnabled) {
      try {
        const res = await fetch("/api/payments/iyzico/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId }),
        });
        const json = (await res.json()) as { url?: string };
        if (res.ok && json.url) {
          window.location.assign(json.url);
          return;
        }
      } catch {
        /* fall through: the order page offers a "Pay now" button */
      }
    }
    router.replace(`/account/orders/${orderId}?placed=1`);
  }

  if (state.items.length === 0) {
    return (
      <div className="rounded-[3px] bg-cream px-8 py-16">
        <p className="font-display text-3xl">{d.cart.emptyTitle}</p>
        <Link href="/shop" className="btn btn-solid mt-6">
          {d.common.exploreShop}
        </Link>
      </div>
    );
  }

  const set = (k: keyof Address) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const fee = tieFee(state);

  return (
    <form onSubmit={placeOrder} className="grid gap-12 lg:grid-cols-[1.2fr_1fr]" noValidate>
      <div className="space-y-12">
        <section>
          <h2 className="font-display text-2xl">{c.address}</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label={c.fullName} name="fullName" autoComplete="name" value={form.fullName} onChange={set("fullName")} error={errors.fullName} />
            </div>
            <div className="sm:col-span-2">
              <Field label={c.phone} name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} error={errors.phone} hint={c.phoneHint} />
            </div>
            <div className="sm:col-span-2">
              <Field label={c.line1} name="line1" autoComplete="address-line1" value={form.line1} onChange={set("line1")} error={errors.line1} />
            </div>
            <div className="sm:col-span-2">
              <Field label={c.line2} name="line2" autoComplete="address-line2" value={form.line2} onChange={set("line2")} />
            </div>
            <Field label={c.district} name="district" autoComplete="address-level3" value={form.district} onChange={set("district")} error={errors.district} />
            <Field label={c.city} name="city" autoComplete="address-level2" value={form.city} onChange={set("city")} error={errors.city} />
            <Field label={c.postal} name="postalCode" autoComplete="postal-code" value={form.postalCode} onChange={set("postalCode")} />
          </div>
          <label className="mt-5 flex items-center gap-3 text-sm text-charcoal/75">
            <input type="checkbox" checked={saveDefault} onChange={(e) => setSaveDefault(e.target.checked)} className="accent-[#252321]" />
            {c.saveDefault}
          </label>
        </section>

        <section>
          <h2 className="font-display text-2xl">{c.touch}</h2>
          <p className="mt-2 text-sm text-charcoal/60">{c.touchLead}</p>
          <div className="mt-6 space-y-5">
            <div>
              <label htmlFor="card" className="eyebrow mb-2 block text-charcoal/60">
                {c.card}
              </label>
              <textarea
                id="card"
                value={card}
                maxLength={300}
                onChange={(e) => setCard(e.target.value)}
                rows={3}
                placeholder={c.cardPlaceholder}
                className="w-full rounded-[3px] border border-charcoal/20 bg-ivory px-4 py-3 text-[0.95rem] focus:border-charcoal focus:outline-none"
              />
              <p className="mt-1 text-right text-xs text-charcoal/45">{card.length}/300</p>
            </div>
            <div>
              <label htmlFor="gift" className="eyebrow mb-2 block text-charcoal/60">
                {c.note}
              </label>
              <textarea
                id="gift"
                value={giftNote}
                maxLength={500}
                onChange={(e) => setGiftNote(e.target.value)}
                rows={2}
                placeholder={c.notePlaceholder}
                className="w-full rounded-[3px] border border-charcoal/20 bg-ivory px-4 py-3 text-[0.95rem] focus:border-charcoal focus:outline-none"
              />
            </div>
          </div>
        </section>
      </div>

      <aside className="lg:sticky lg:top-[calc(var(--header-h)+1rem)] lg:self-start">
        <div className="rounded-[3px] bg-cream p-6 md:p-8">
          <h2 className="font-display text-2xl">{c.yourOrder}</h2>
          <ul className="mt-5 space-y-3 text-sm">
            {state.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-4">
                <span className="text-charcoal/75">
                  {i.quantity} × {i.type === "custom" ? d.common.customBouquet : productName(i.slug, PRODUCT_BY_SLUG[i.slug]?.name ?? i.slug, locale)}
                  {i.type === "bouquet" && ` (${d.common.bouquetOf(i.size)})`}
                </span>
                <span>{formatPrice(unitPrice(i) * i.quantity)}</span>
              </li>
            ))}
            {fee > 0 && (
              <li className="flex justify-between gap-4">
                <span className="text-charcoal/75">{d.cart.tieFee}</span>
                <span>{formatPrice(fee)}</span>
              </li>
            )}
          </ul>

          {/* coupon */}
          <div className="mt-6">
            {coupon ? (
              <div className="flex items-center justify-between rounded-[3px] bg-ivory px-4 py-3 text-sm">
                <span>
                  ✦ <strong className="font-medium">{c.couponApplied(coupon.code)}</strong>
                </span>
                <button type="button" onClick={() => setCoupon(null)} className="link-line text-xs uppercase tracking-[0.14em] text-charcoal/60">
                  {c.removeCoupon}
                </button>
              </div>
            ) : (
              <div>
                <label htmlFor="coupon" className="eyebrow mb-2 block text-charcoal/60">
                  {c.coupon}
                </label>
                <div className="flex gap-2">
                  <input
                    id="coupon"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        applyCoupon();
                      }
                    }}
                    maxLength={40}
                    autoComplete="off"
                    className="min-w-0 flex-1 rounded-[3px] border border-charcoal/20 bg-ivory px-4 py-2.5 uppercase tracking-[0.08em] focus:border-charcoal focus:outline-none"
                  />
                  <button type="button" onClick={applyCoupon} disabled={checking || !codeInput.trim()} className="btn btn-ghost px-5 py-2.5 disabled:opacity-40">
                    {c.apply}
                  </button>
                </div>
                {couponMsg && <p className="mt-2 text-sm text-burgundy">{couponMsg}</p>}
              </div>
            )}
          </div>

          {/* points */}
          {balance > 0 && (
            <label className={`mt-4 flex items-start gap-3 rounded-[3px] bg-ivory px-4 py-3 text-sm ${sums.maxPoints === 0 ? "opacity-60" : "cursor-pointer"}`}>
              <input
                type="checkbox"
                checked={usePoints && sums.maxPoints > 0}
                disabled={sums.maxPoints === 0}
                onChange={(e) => setUsePoints(e.target.checked)}
                className="mt-0.5 accent-[#252321]"
              />
              <span>
                <span className="block font-medium">{c.usePoints}</span>
                <span className="block text-xs text-charcoal/60">
                  {c.pointsBalance(balance)}
                  {sums.maxPoints > 0 && ` · ${c.pointsValue(sums.maxPoints, formatPrice(pointsValue(sums.maxPoints)))}`}
                </span>
                <span className="block text-xs text-charcoal/50">{c.pointsNote}</span>
              </span>
            </label>
          )}

          <div className="hairline my-5 text-charcoal" />
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-charcoal/65">{d.common.subtotal}</dt>
              <dd>{formatPrice(base.subtotal)}</dd>
            </div>
            {sums.discount > 0 && (
              <div className="flex justify-between text-forest">
                <dt>
                  {d.common.discount} ({coupon?.code})
                </dt>
                <dd>−{formatPrice(sums.discount)}</dd>
              </div>
            )}
            {sums.pointsDiscount > 0 && (
              <div className="flex justify-between text-forest">
                <dt>
                  {d.common.points} ({sums.points})
                </dt>
                <dd>−{formatPrice(sums.pointsDiscount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-charcoal/65">{d.common.delivery}</dt>
              <dd>{sums.shipping === 0 ? d.common.free : formatPrice(sums.shipping)}</dd>
            </div>
            <div className="flex justify-between pt-2 font-display text-xl">
              <dt>{d.common.total}</dt>
              <dd>{formatPrice(sums.total)}</dd>
            </div>
          </dl>

          <div className="mt-6">
            <Notice>{paymentEnabled ? c.payNote : c.payOff}</Notice>
          </div>
          {error && (
            <div className="mt-4">
              <Notice tone="error">{error}</Notice>
            </div>
          )}
          <button type="submit" disabled={busy} className="btn btn-solid mt-6 w-full justify-center py-4 disabled:opacity-50">
            {busy ? c.placing : paymentEnabled ? c.placeAndPay : c.place}
          </button>
          <p className="mt-4 text-center text-xs text-charcoal/50">
            {c.agree1}{" "}
            <Link href="/terms" className="link-line">
              {c.agree2}
            </Link>
            .
          </p>
        </div>
      </aside>
    </form>
  );
}
