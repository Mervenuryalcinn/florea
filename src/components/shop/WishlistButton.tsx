"use client";

import { useWishlist, wishlist } from "@/lib/store/wishlist";
import { useT } from "@/lib/i18n/client";

export function WishlistButton({ slug, className = "", label = false }: { slug: string; className?: string; label?: boolean }) {
  const list = useWishlist();
  const active = list.includes(slug);
  const { t } = useT();
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? t.common.removeFromWishlist : t.common.addToWishlist}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        void wishlist.toggle(slug);
      }}
      className={`inline-flex items-center gap-2 transition-colors ${className}`}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden className={active ? "text-burgundy" : ""}>
        <path
          d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20Z"
          fill={active ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.3"
        />
      </svg>
      {label && <span className="text-xs uppercase tracking-[0.18em]">{active ? t.common.saved : t.common.save}</span>}
    </button>
  );
}
