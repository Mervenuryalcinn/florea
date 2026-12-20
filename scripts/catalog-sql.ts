/** Prints SQL that upserts catalogue prices into public.products (the checkout's source of truth). */
import { PRODUCTS, productMaterials } from "../src/lib/catalog/products";
const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
const rows = PRODUCTS.map(
  (p) => `(${q(p.slug)}, ${q(p.name)}, ${q(p.kind === "stem" ? p.material : productMaterials(p).join("+"))}, ${q(p.kind)}, ${p.priceMinor})`,
);
console.log(`insert into public.products (slug, name, material, kind, price_minor) values
${rows.join(",\n")}
on conflict (slug) do update set name = excluded.name, material = excluded.material, kind = excluded.kind,
  price_minor = excluded.price_minor, active = true, updated_at = now();`);
