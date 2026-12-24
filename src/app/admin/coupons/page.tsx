import { supabaseServer } from "@/lib/supabase/server";
import { getT } from "@/lib/i18n/server";
import { CouponManager, type AdminCoupon } from "./CouponManager";

export default async function AdminCoupons() {
  const { t } = await getT();
  const supabase = await supabaseServer();
  const { data } = await supabase
    .from("coupons")
    .select("code, kind, value, min_order_minor, max_uses, uses, first_order_only, expires_at, active, description")
    .order("created_at", { ascending: false });
  return (
    <div>
      <h1 className="font-display text-4xl">{t.admin.nav.coupons}</h1>
      <CouponManager initial={(data as AdminCoupon[]) ?? []} />
    </div>
  );
}
