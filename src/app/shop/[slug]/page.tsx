import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PRODUCTS, PRODUCT_BY_SLUG, imageFor, productMaterials } from "@/lib/catalog/products";
import { MATERIAL_BY_ID } from "@/lib/catalog/materials";
import { ProductExperience } from "@/components/shop/ProductExperience";
import { ProductCard } from "@/components/shop/ProductCard";
import { siteConfig } from "@/lib/site";

type Params = { slug: string };

export const dynamicParams = false;
export function generateStaticParams(): Params[] {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const p = PRODUCT_BY_SLUG[slug];
  if (!p) return {};
  return {
    title: p.name,
    description: `${p.tagline} ${p.description}`.slice(0, 160),
    openGraph: { title: `${p.name} · FLORÉA`, description: p.tagline, images: [{ url: imageFor(p), width: 800, height: 1000 }] },
  };
}

export default async function ProductPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const product = PRODUCT_BY_SLUG[slug];
  if (!product) notFound();

  const mats = productMaterials(product);
  const related = PRODUCTS.filter(
    (p) => p.slug !== product.slug && (productMaterials(p).some((m) => mats.includes(m)) || p.collections.some((c) => product.collections.includes(c))),
  )
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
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
          <Link href="/shop" className="link-line">Shop</Link>
          <span className="mx-2">/</span>
          {product.kind === "stem" ? (
            <Link href={`/shop?material=${product.material}`} className="link-line">
              {MATERIAL_BY_ID[product.material].name}
            </Link>
          ) : (
            <Link href="/shop?format=arrangement" className="link-line">Ready bouquets</Link>
          )}
        </nav>
        <ProductExperience product={product} />

        {related.length > 0 && (
          <section className="mt-28" aria-labelledby="related-title">
            <h2 id="related-title" className="font-display text-[clamp(2rem,3.4vw,3rem)]">
              You may also <em className="font-editorial italic text-burgundy">love</em>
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
