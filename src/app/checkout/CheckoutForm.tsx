"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { z } from "zod";
import { supabaseBrowser } from "@/lib/supabase/client";
import { cart, checkoutPayload, totals, unitPrice, useCart, tieFee } from "@/lib/store/cart";
import { PRODUCT_BY_SLUG } from "@/lib/catalog/products";
import { formatPrice } from "@/lib/catalog/pricing";
import { Field, Notice } from "@/components/auth/AuthShell";

const address = z.object({
  fullName: z.string().trim().min(3, "Please enter the recipient’s full name.").max(120),
  phone: z
    .string()
    .trim()
    .regex(/^[+0-9 ()-]{10,20}$/, "Please enter a valid phone number."),
  line1: z.string().trim().min(5, "Please enter the street address.").max(200),
  line2: z.string().trim().max(200).optional(),
  district: z.string().trim().min(2, "Please enter the district.").max(80),
  city: z.string().trim().min(2, "Please enter the city.").max(80),
  postalCode: z.string().trim().max(12).optional(),
});
type Address = z.infer<typeof address>;

const ERRORS: Record<string, string> = {
  invalid_address: "Please check the delivery address.",
  unknown_product: "One of the items is no longer available. Please review your bag.",
  invalid_custom: "A custom bouquet needs between 3 and 40 stems.",
  not_authenticated: "Your session has expired. Please sign in again.",
};

export function CheckoutForm() {
  const router = useRouter();
  const state = useCart();
  const t = totals(state);
  const [form, setForm] = useState<Address>({ fullName: "", phone: "", line1: "", line2: "", district: "", city: "", postalCode: "" });
  const [saveDefault, setSaveDefault] = useState(true);
  const [giftNote, setGiftNote] = useState("");
  const [card, setCard] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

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
  }, []);

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    const parsed = address.safeParse(form);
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
    });
    if (error || !data) {
      setBusy(false);
      const key = Object.keys(ERRORS).find((k) => error?.message?.includes(k));
      setError(key ? ERRORS[key] : "We couldn’t place your order. Please try again.");
      return;
    }
    if (saveDefault) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) await supabase.from("profiles").update({ default_address: parsed.data, phone: parsed.data.phone, updated_at: new Date().toISOString() }).eq("id", user.id);
    }
    cart.clear();
    router.replace(`/account/orders/${data}?placed=1`);
  }

  if (state.items.length === 0) {
    return (
      <div className="rounded-[3px] bg-cream px-8 py-16">
        <p className="font-display text-3xl">Your bag is empty.</p>
        <Link href="/shop" className="btn btn-solid mt-6">
          Explore the shop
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
          <h2 className="font-display text-2xl">Delivery address</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Recipient’s full name" name="fullName" autoComplete="name" value={form.fullName} onChange={set("fullName")} error={errors.fullName} />
            </div>
            <div className="sm:col-span-2">
              <Field label="Phone" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} error={errors.phone} hint="For the courier only." />
            </div>
            <div className="sm:col-span-2">
              <Field label="Street address" name="line1" autoComplete="address-line1" value={form.line1} onChange={set("line1")} error={errors.line1} />
            </div>
            <div className="sm:col-span-2">
              <Field label="Apartment, floor (optional)" name="line2" autoComplete="address-line2" value={form.line2} onChange={set("line2")} />
            </div>
            <Field label="District" name="district" autoComplete="address-level3" value={form.district} onChange={set("district")} error={errors.district} />
            <Field label="City" name="city" autoComplete="address-level2" value={form.city} onChange={set("city")} error={errors.city} />
            <Field label="Postal code (optional)" name="postalCode" autoComplete="postal-code" value={form.postalCode} onChange={set("postalCode")} />
          </div>
          <label className="mt-5 flex items-center gap-3 text-sm text-charcoal/75">
            <input type="checkbox" checked={saveDefault} onChange={(e) => setSaveDefault(e.target.checked)} className="accent-[#252321]" />
            Save as my default address
          </label>
        </section>

        <section>
          <h2 className="font-display text-2xl">A personal touch</h2>
          <p className="mt-2 text-sm text-charcoal/60">Every order comes with a small surprise from the atelier.</p>
          <div className="mt-6 space-y-5">
            <div>
              <label htmlFor="card" className="eyebrow mb-2 block text-charcoal/60">
                Occasion card message (optional)
              </label>
              <textarea
                id="card"
                value={card}
                maxLength={300}
                onChange={(e) => setCard(e.target.value)}
                rows={3}
                placeholder="Handwritten by us on a FLORÉA card…"
                className="w-full rounded-[3px] border border-charcoal/20 bg-ivory px-4 py-3 text-[0.95rem] focus:border-charcoal focus:outline-none"
              />
              <p className="mt-1 text-right text-xs text-charcoal/45">{card.length}/300</p>
            </div>
            <div>
              <label htmlFor="gift" className="eyebrow mb-2 block text-charcoal/60">
                Note for the atelier (optional)
              </label>
              <textarea
                id="gift"
                value={giftNote}
                maxLength={500}
                onChange={(e) => setGiftNote(e.target.value)}
                rows={2}
                placeholder="Delivery time, gift wrapping wishes…"
                className="w-full rounded-[3px] border border-charcoal/20 bg-ivory px-4 py-3 text-[0.95rem] focus:border-charcoal focus:outline-none"
              />
            </div>
          </div>
        </section>
      </div>

      <aside className="lg:sticky lg:top-[calc(var(--header-h)+1rem)] lg:self-start">
        <div className="rounded-[3px] bg-cream p-6 md:p-8">
          <h2 className="font-display text-2xl">Your order</h2>
          <ul className="mt-5 space-y-3 text-sm">
            {state.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-4">
                <span className="text-charcoal/75">
                  {i.quantity} × {i.type === "custom" ? "Custom bouquet" : PRODUCT_BY_SLUG[i.slug]?.name}
                  {i.type === "bouquet" && ` (bouquet of ${i.size})`}
                </span>
                <span>{formatPrice(unitPrice(i) * i.quantity)}</span>
              </li>
            ))}
            {fee > 0 && (
              <li className="flex justify-between gap-4">
                <span className="text-charcoal/75">Hand-tying & wrapping</span>
                <span>{formatPrice(fee)}</span>
              </li>
            )}
          </ul>
          <div className="hairline my-5 text-charcoal" />
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-charcoal/65">Delivery</dt>
              <dd>{t.shipping === 0 ? "Free" : formatPrice(t.shipping)}</dd>
            </div>
            <div className="flex justify-between font-display text-xl">
              <dt>Total</dt>
              <dd>{formatPrice(t.total)}</dd>
            </div>
          </dl>

          <div className="mt-6">
            <Notice>
              <strong className="font-medium">Online payment is coming soon.</strong> Your order will be saved as “Awaiting payment” — no card is
              charged now. We’ll contact you to confirm payment before we start making it.
            </Notice>
          </div>
          {error && (
            <div className="mt-4">
              <Notice tone="error">{error}</Notice>
            </div>
          )}
          <button type="submit" disabled={busy} className="btn btn-solid mt-6 w-full justify-center py-4 disabled:opacity-50">
            {busy ? "Placing your order…" : "Place order"}
          </button>
          <p className="mt-4 text-center text-xs text-charcoal/50">
            By placing your order you agree to our{" "}
            <Link href="/terms" className="link-line">
              terms
            </Link>
            .
          </p>
        </div>
      </aside>
    </form>
  );
}
