import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/catalog/pricing";
import { ORDER_TONE, dateFormatter, type OrderRow } from "@/lib/orders";
import { getT } from "@/lib/i18n/server";
import { pointsValue } from "@/lib/loyalty";
import { ProfileForm, SignOutButton } from "./AccountActions";
import { GiftCalendar, type GiftDate } from "./GiftCalendar";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t.account.eyebrow, robots: { index: false } };
}
export const dynamic = "force-dynamic";

type Loyalty = { balance: number; lifetime: number; tier: "bronze" | "silver" | "gold" | "platinum"; next: number | null };
type Tx = { id: string; points: number; reason: keyof ReturnType<typeof reasons>; created_at: string };
const reasons = (r: Record<string, string>) => r as Record<"order_paid" | "order_cancelled" | "redeemed" | "redeem_refund" | "birthday" | "admin", string>;

export default async function AccountPage() {
  const { t, locale } = await getT();
  const a = t.account;
  const l = t.loyalty;
  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/account");

  const [{ data: profile }, { data: orders }, { data: loyalty }, { data: txs }, { data: gifts }, { data: isAdmin }] = await Promise.all([
    supabase.from("profiles").select("full_name, phone, birthday, locale").eq("id", user.id).maybeSingle(),
    supabase.from("orders").select("id, number, status, total_minor, created_at").order("created_at", { ascending: false }),
    supabase.rpc("my_loyalty"),
    supabase.from("loyalty_transactions").select("id, points, reason, created_at").order("created_at", { ascending: false }).limit(8),
    supabase.from("gift_dates").select("id, label, person, month, day, remind_days").order("month").order("day"),
    supabase.rpc("is_admin"),
  ]);
  const name = profile?.full_name || user.user_metadata?.full_name || user.email?.split("@")[0];
  const date = dateFormatter(locale);
  const loy = (loyalty as Loyalty | null) ?? { balance: 0, lifetime: 0, tier: "bronze", next: 1000 };
  const nextTier = loy.next === 1000 ? "silver" : loy.next === 2500 ? "gold" : loy.next === 5000 ? "platinum" : null;
  const progress = loy.next ? Math.min(100, Math.round((loy.lifetime / loy.next) * 100)) : 100;

  return (
    <div className="px-5 pb-32 pt-[calc(var(--header-h)+3.5rem)] md:px-10">
      <div className="mx-auto max-w-[1600px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow text-burgundy">{a.eyebrow}</p>
            <h1 className="mt-4 font-display text-[clamp(2.6rem,5vw,4.6rem)] leading-none">
              {a.hello} <em className="font-editorial italic">{name}</em>
            </h1>
            <p className="mt-3 text-charcoal/60">{user.email}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {isAdmin === true && (
              <Link href="/admin" className="btn btn-solid">
                {a.admin}
              </Link>
            )}
            <Link href="/wishlist" className="btn btn-ghost">
              {a.wishlist}
            </Link>
            <SignOutButton />
          </div>
        </div>

        {/* rewards */}
        <section aria-labelledby="rewards-title" className="mt-14 grid gap-6 rounded-[3px] bg-charcoal p-7 text-ivory md:grid-cols-[1fr_1.2fr] md:p-10">
          <div>
            <p id="rewards-title" className="eyebrow text-champagne">
              {l.title}
            </p>
            <p className="mt-4 font-display text-[clamp(2.6rem,5vw,4rem)] leading-none">{loy.balance.toLocaleString(locale === "tr" ? "tr-TR" : "en-GB")}</p>
            <p className="mt-2 text-sm text-ivory/65">
              {l.balance} · {l.worth(formatPrice(pointsValue(loy.balance)))}
            </p>
            <div className="mt-6">
              <div className="flex justify-between text-xs uppercase tracking-[0.14em] text-ivory/60">
                <span>
                  {l.tier}: <span className="text-champagne">{l.tiers[loy.tier]}</span>
                </span>
                {nextTier && loy.next && <span>{l.toNext(loy.next - loy.lifetime, l.tiers[nextTier])}</span>}
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ivory/15">
                <div className="h-full rounded-full bg-champagne" style={{ width: `${progress}%` }} />
              </div>
              {!nextTier && <p className="mt-2 text-xs text-ivory/60">{l.top}</p>}
            </div>
            <p className="mt-6 text-xs leading-relaxed text-ivory/55">{l.how}</p>
          </div>
          <div>
            <p className="eyebrow text-ivory/60">{l.history}</p>
            {!txs || txs.length === 0 ? (
              <p className="mt-4 text-sm text-ivory/55">—</p>
            ) : (
              <ul className="mt-3 divide-y divide-ivory/10 text-sm">
                {(txs as Tx[]).map((x) => (
                  <li key={x.id} className="flex justify-between gap-4 py-2.5">
                    <span>
                      {reasons(l.reasons)[x.reason] ?? x.reason} <span className="text-ivory/45">· {date.format(new Date(x.created_at))}</span>
                    </span>
                    <span className={x.points >= 0 ? "text-champagne" : "text-ivory/60"}>
                      {x.points > 0 ? "+" : ""}
                      {x.points}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <div className="mt-16 grid gap-16 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-16">
            <section aria-labelledby="orders-title">
              <h2 id="orders-title" className="font-display text-3xl">
                {a.orders}
              </h2>
              {!orders || orders.length === 0 ? (
                <div className="mt-6 rounded-[3px] bg-cream px-6 py-10">
                  <p className="text-charcoal/70">{a.noOrders}</p>
                  <Link href="/shop" className="btn btn-solid mt-5">
                    {t.common.goShopping}
                  </Link>
                </div>
              ) : (
                <ul className="mt-6 divide-y divide-charcoal/10 border-y border-charcoal/10">
                  {(orders as Pick<OrderRow, "id" | "number" | "status" | "total_minor" | "created_at">[]).map((o) => (
                    <li key={o.id}>
                      <Link href={`/account/orders/${o.id}`} className="group flex flex-wrap items-center justify-between gap-4 py-5">
                        <div>
                          <p className="font-medium group-hover:text-burgundy">{o.number}</p>
                          <p className="text-sm text-charcoal/55">{date.format(new Date(o.created_at))}</p>
                        </div>
                        <span className={`rounded-full px-3 py-1 text-xs ${ORDER_TONE[o.status] ?? ""}`}>
                          {t.order.statuses[o.status as keyof typeof t.order.statuses] ?? o.status}
                        </span>
                        <span className="flex items-center gap-3">
                          {formatPrice(o.total_minor)} <span className="transition-transform group-hover:translate-x-1">→</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <GiftCalendar initial={(gifts as GiftDate[]) ?? []} />
          </div>

          <section aria-labelledby="details-title">
            <h2 id="details-title" className="font-display text-3xl">
              {a.details}
            </h2>
            <div className="mt-6 rounded-[3px] bg-cream p-6">
              <ProfileForm
                userId={user.id}
                name={profile?.full_name ?? ""}
                phone={profile?.phone ?? ""}
                birthday={profile?.birthday ?? ""}
                locale={profile?.locale === "en" || profile?.locale === "tr" ? profile.locale : locale}
              />
            </div>
            <p className="mt-4 text-xs leading-relaxed text-charcoal/55">
              {a.passwordNote1}{" "}
              <Link href="/forgot-password" className="link-line">
                {a.passwordNote2}
              </Link>
              {a.passwordNote3}{" "}
              <Link href="/contact" className="link-line">
                {a.passwordNote4}
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
