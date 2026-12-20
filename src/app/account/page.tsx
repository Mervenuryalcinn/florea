import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/catalog/pricing";
import { ORDER_STATUS, dateFmt, type OrderRow } from "@/lib/orders";
import { ProfileForm, SignOutButton } from "./AccountActions";

export const metadata: Metadata = { title: "My account", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/account");

  const [{ data: profile }, { data: orders }] = await Promise.all([
    supabase.from("profiles").select("full_name, phone").eq("id", user.id).maybeSingle(),
    supabase.from("orders").select("id, number, status, total_minor, created_at").order("created_at", { ascending: false }),
  ]);
  const name = profile?.full_name || user.user_metadata?.full_name || user.email?.split("@")[0];

  return (
    <div className="px-5 pb-32 pt-[calc(var(--header-h)+3.5rem)] md:px-10">
      <div className="mx-auto max-w-[1600px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow text-burgundy">My account</p>
            <h1 className="mt-4 font-display text-[clamp(2.6rem,5vw,4.6rem)] leading-none">
              Hello, <em className="font-editorial italic">{name}</em>
            </h1>
            <p className="mt-3 text-charcoal/60">{user.email}</p>
          </div>
          <div className="flex gap-3">
            <Link href="/wishlist" className="btn btn-ghost">
              Wishlist
            </Link>
            <SignOutButton />
          </div>
        </div>

        <div className="mt-16 grid gap-16 lg:grid-cols-[1.4fr_1fr]">
          <section aria-labelledby="orders-title">
            <h2 id="orders-title" className="font-display text-3xl">
              Orders
            </h2>
            {!orders || orders.length === 0 ? (
              <div className="mt-6 rounded-[3px] bg-cream px-6 py-10">
                <p className="text-charcoal/70">You haven’t placed an order yet.</p>
                <Link href="/shop" className="btn btn-solid mt-5">
                  Start shopping
                </Link>
              </div>
            ) : (
              <ul className="mt-6 divide-y divide-charcoal/10 border-y border-charcoal/10">
                {(orders as Pick<OrderRow, "id" | "number" | "status" | "total_minor" | "created_at">[]).map((o) => (
                  <li key={o.id}>
                    <Link href={`/account/orders/${o.id}`} className="group flex flex-wrap items-center justify-between gap-4 py-5">
                      <div>
                        <p className="font-medium group-hover:text-burgundy">{o.number}</p>
                        <p className="text-sm text-charcoal/55">{dateFmt.format(new Date(o.created_at))}</p>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs ${ORDER_STATUS[o.status]?.tone ?? ""}`}>{ORDER_STATUS[o.status]?.label ?? o.status}</span>
                      <span className="flex items-center gap-3">
                        {formatPrice(o.total_minor)} <span className="transition-transform group-hover:translate-x-1">→</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section aria-labelledby="details-title">
            <h2 id="details-title" className="font-display text-3xl">
              My details
            </h2>
            <div className="mt-6 rounded-[3px] bg-cream p-6">
              <ProfileForm userId={user.id} name={profile?.full_name ?? ""} phone={profile?.phone ?? ""} />
            </div>
            <p className="mt-4 text-xs leading-relaxed text-charcoal/55">
              To change your password, use{" "}
              <Link href="/forgot-password" className="link-line">
                reset password
              </Link>
              . To delete your account and data (KVKK), write to us from the{" "}
              <Link href="/contact" className="link-line">
                contact page
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
