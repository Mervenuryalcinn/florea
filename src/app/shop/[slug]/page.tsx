import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PRODUCTS, PRODUCT_BY_SLUG, imageFor, productMaterials } from "@/lib/catalog/products";
import { MATERIAL_BY_ID } from "@/lib/catalog/materials";
import { ProductExperience } from "@/components/shop/ProductExperience";
import { ProductCard } from "@/components/shop/ProductCard";
import { siteConfig } from "@/lib/site";
import { getT } from "@/lib/i18n/server";
import { materialText, productText } from "@/lib/catalog/i18n";
import { Reviews } from "@/components/shop/Reviews";

type Params = { slug: string };

export const dynamicParams = false;
export const dynamic = "force-dynamic"; // language comes from a cookie
export function generateStaticParams(): Params[] {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const p = PRODUCT_BY_SLUG[slug];
  if (!p) return {};
  const { locale } = await getT();
  const tx = productText(p, locale);
  return {
    title: tx.name,
    description: `${tx.tagline} ${tx.description}`.slice(0, 160),
    openGraph: { title: `${tx.name} · FLORÉA`, description: tx.tagline, images: [{ url: imageFor(p), width: 800, height: 1000 }] },
  };
}

export default async function ProductPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const product = PRODUCT_BY_SLUG[slug];
  if (!product) notFound();

  const { t, locale } = await getT();
  const tx = productText(product, locale);
  const mats = productMaterials(product);
  const related = PRODUCTS.filter(
    (p) => p.slug !== product.slug && (productMaterials(p).some((m) => mats.includes(m)) || p.collections.some((c) => product.collections.includes(c))),
  )
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: tx.name,
    description: tx.description,
    image: `${siteConfig.url}${imageFor(product)}`,
    brand: { "@type": "Brand", name: "FLORÉA" },
    material: mats.map((m) => MATERIAL_BY_ID[m].short).join(", "),
    offers: {
      "@type": "Offer",
      priceCurrency: "TRY",
      price: (product.priceMinor / 100).toFixed(2),
      availability: "https://schema.org/MadeToOrder",
      url: `${siteConfig.url}/shop/${product.slug}`,
    },
  };

  return (
    <div className="px-5 pb-28 pt-[calc(var(--header-h)+1.5rem)] md:px-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mx-auto max-w-[1600px]">
        <nav aria-label="Breadcrumb" className="mb-8 text-xs uppercase tracking-[0.16em] text-charcoal/50">
          <Link href="/shop" className="link-line">{t.product.breadcrumbShop}</Link>
          <span className="mx-2">/</span>
          {product.kind === "stem" ? (
            <Link href={`/shop?material=${product.material}`} className="link-line">
              {materialText(product.material, locale).name}
            </Link>
          ) : (
            <Link href="/shop?format=arrangement" className="link-line">{t.product.readyBouquets}</Link>
          )}
        </nav>
        <ProductExperience product={product} />
        <Reviews slug={product.slug} />

        {related.length > 0 && (
          <section className="mt-28" aria-labelledby="related-title">
            <h2 id="related-title" className="font-display text-[clamp(2rem,3.4vw,3rem)]">
              {t.product.related1} <em className="font-editorial italic text-burgundy">{t.product.related2}</em>
            </h2>
            <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
              {related.map((p) => (
                <li key={p.slug}>
                  <ProductCard product={p} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
