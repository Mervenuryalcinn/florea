import { supabaseServer } from "@/lib/supabase/server";
import { getT } from "@/lib/i18n/server";
import { ProductsTable, type AdminProduct } from "./ProductsTable";

export default async function AdminProducts() {
  const { t } = await getT();
  const supabase = await supabaseServer();
  const { data } = await supabase.from("products").select("slug, name, material, kind, price_minor, stock, active").order("kind").order("material").order("name");
  return (
    <div>
      <h1 className="font-display text-4xl">{t.admin.nav.products}</h1>
      <p className="mt-2 text-sm text-charcoal/60">{t.admin.priceNote}</p>
      <ProductsTable initial={(data as AdminProduct[]) ?? []} />
    </div>
  );
}
