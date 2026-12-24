"use client";

import Link from "next/link";
import { PRODUCT_BY_SLUG } from "@/lib/catalog/products";
import { useWishlist } from "@/lib/store/wishlist";
import { useUser } from "@/lib/store/auth";
import { ProductCard } from "@/components/shop/ProductCard";
import { PageIntro } from "@/components/ui/PageIntro";
import { useT } from "@/lib/i18n/client";

export default function WishlistPage() {
  const list = useWishlist();
  const user = useUser();
  const { t } = useT();
  const w = t.wishlist;
  const products = list.map((s) => PRODUCT_BY_SLUG[s]).filter(Boolean);
  return (
    <>
      <PageIntro eyebrow={w.eyebrow} title={<>{w.title1} <em className="font-editorial italic text-burgundy">{w.title2}</em></>} />
      <div className="mx-auto max-w-[1600px] px-5 pb-32 md:px-10">
        {user === null && products.length > 0 && (
          <p className="mb-8 rounded-[3px] bg-cream px-5 py-4 text-sm">
            {w.device1}{" "}
            <Link href="/login?next=/wishlist" className="link-line">
              {w.device2}
            </Link>{" "}
            {w.device3}
          </p>
        )}
        {products.length === 0 ? (
          <div className="rounded-[3px] bg-cream px-8 py-16">
            <p className="font-display text-3xl">{w.emptyTitle}</p>
            <p className="mt-3 text-charcoal/60">{w.emptyText}</p>
            <Link href="/shop" className="btn btn-solid mt-6">
              {t.common.exploreShop}
            </Link>
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
            {products.map((p) => (
              <li key={p.slug}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
