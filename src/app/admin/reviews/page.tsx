import { supabaseServer } from "@/lib/supabase/server";
import { getT } from "@/lib/i18n/server";
import { ReviewModeration, type AdminReview } from "./ReviewModeration";

export default async function AdminReviews() {
  const { t } = await getT();
  const supabase = await supabaseServer();
  const { data } = await supabase
    .from("reviews")
    .select("id, product_slug, display_name, rating, title, body, status, created_at")
    .order("status", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(300);
  const list = ((data as AdminReview[]) ?? []).sort((x, y) => Number(y.status === "pending") - Number(x.status === "pending"));
  return (
    <div>
      <h1 className="font-display text-4xl">{t.admin.nav.reviews}</h1>
      <ReviewModeration initial={list} />
    </div>
  );
}
