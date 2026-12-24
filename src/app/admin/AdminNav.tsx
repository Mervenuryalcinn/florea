"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "@/lib/i18n/client";

const LINKS = [
  { href: "/admin", key: "dashboard" },
  { href: "/admin/orders", key: "orders" },
  { href: "/admin/products", key: "products" },
  { href: "/admin/coupons", key: "coupons" },
  { href: "/admin/reviews", key: "reviews" },
  { href: "/admin/inbox", key: "inbox" },
] as const;

export function AdminNav() {
  const path = usePathname();
  const { t } = useT();
  return (
    <nav aria-label={t.admin.title} className="mt-5 flex gap-1 overflow-x-auto lg:flex-col">
      {LINKS.map((l) => {
        const active = l.href === "/admin" ? path === "/admin" : path.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`whitespace-nowrap rounded-[3px] px-3 py-2.5 text-sm transition ${active ? "bg-charcoal text-ivory" : "hover:bg-cream"}`}
          >
            {t.admin.nav[l.key]}
          </Link>
        );
      })}
      <Link href="/" className="whitespace-nowrap px-3 py-2.5 text-sm text-charcoal/55 hover:text-charcoal lg:mt-4">
        ← {t.admin.viewSite}
      </Link>
    </nav>
  );
}
