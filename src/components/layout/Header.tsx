"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Logo } from "./Logo";
import { BagIcon, HeartIcon, SearchIcon, UserIcon } from "./Icons";
import { mainNav, siteConfig } from "@/lib/site";
import { totals, useCart } from "@/lib/store/cart";
import { useWishlist, useWishlistSync } from "@/lib/store/wishlist";
import { useUser } from "@/lib/store/auth";
import { useT } from "@/lib/i18n/client";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { supabaseBrowser } from "@/lib/supabase/client";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const cartState = useCart();
  const count = totals(cartState).count;
  const wish = useWishlist().length;
  const user = useUser();
  const searchInput = useRef<HTMLInputElement>(null);
  const { t } = useT();
  const [isAdmin, setIsAdmin] = useState(false);
  useWishlistSync();

  useEffect(() => {
    if (!user) return setIsAdmin(false);
    supabaseBrowser()
      .rpc("is_admin")
      .then(({ data }) => setIsAdmin(Boolean(data)));
  }, [user]);

  const immersive = pathname === "/";

  // Hide the bar while scrolling down, reveal it when scrolling up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      setHidden(y > 160 && y > last + 2);
      if (y < last - 2) setHidden(false);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setSearch(false);
  }, [pathname]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setSearch(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (search) searchInput.current?.focus();
  }, [search]);

  // On the 3D homepage the bar blends with the scene; elsewhere it is a calm, solid bar.
  const style = immersive
    ? "text-ivory mix-blend-difference"
    : `text-charcoal ${scrolled ? "bg-ivory/92 shadow-[0_1px_0_rgba(37,35,33,0.08)] backdrop-blur-md" : "bg-ivory"}`;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color] duration-700 ease-[var(--ease-luxe)] ${style} ${
          hidden && !open && !search ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        <div className="mx-auto grid h-[var(--header-h)] max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center px-5 md:px-10">
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex gap-7 text-[0.72rem] uppercase tracking-[0.2em]">
              {mainNav.slice(1).map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link href={item.href} className={`link-line pb-1 ${active ? "[background-size:100%_1px]" : ""}`} aria-current={active ? "page" : undefined}>
                      {t.nav[item.key]}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex h-10 w-10 items-center justify-start lg:hidden"
            aria-label={t.header.openMenu}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            <span className="flex w-6 flex-col gap-[6px]">
              <span className="h-px w-6 bg-current" />
              <span className="h-px w-4 bg-current" />
            </span>
          </button>

          <Logo />

          <div className="flex items-center justify-end gap-0.5 md:gap-2">
            <LocaleSwitcher className="mr-2 hidden md:flex" />
            {isAdmin && (
              <Link href="/admin" className="mr-1 hidden rounded-full border border-current/30 px-3 py-1 text-[0.62rem] uppercase tracking-[0.18em] hover:border-current lg:inline-block">
                {t.header.admin}
              </Link>
            )}
            <button type="button" onClick={() => setSearch((s) => !s)} aria-label={t.header.search} aria-expanded={search} className="hidden h-10 w-10 items-center justify-center rounded-full transition-opacity hover:opacity-60 sm:flex">
              <SearchIcon />
            </button>
            <HeaderIcon href={user ? "/account" : "/login"} label={user ? t.header.account : t.header.signIn} className="hidden sm:flex">
              <UserIcon />
              {user && <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-current" aria-hidden />}
            </HeaderIcon>
            <HeaderIcon href="/wishlist" label={`${t.header.wishlist}${wish ? `, ${t.header.items(wish)}` : ""}`}>
              <HeartIcon />
              {wish > 0 && <Badge n={wish} light={immersive} />}
            </HeaderIcon>
            <HeaderIcon href="/cart" label={`${t.header.bag}${count ? `, ${t.header.items(count)}` : ""}`}>
              <BagIcon />
              {count > 0 && <Badge n={count} light={immersive} />}
            </HeaderIcon>
          </div>
        </div>

        <AnimatePresence>
          {search && (
            <motion.form
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              onSubmit={(e) => {
                e.preventDefault();
                const q = searchInput.current?.value.trim();
                router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
              }}
              className="mx-auto max-w-[1600px] px-5 pb-5 md:px-10"
            >
              <label className="flex items-center gap-3 border-b border-current/30 pb-2">
                <SearchIcon />
                <span className="sr-only">{t.header.search}</span>
                <input ref={searchInput} type="search" placeholder={t.header.searchPlaceholder} className="w-full bg-transparent py-2 font-display text-2xl placeholder:opacity-40 focus:outline-none" />
              </label>
            </motion.form>
          )}
        </AnimatePresence>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={t.header.menu}
            className="fixed inset-0 z-[60] flex flex-col bg-forest text-ivory"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex h-[var(--header-h)] items-center justify-between px-5">
              <span className="eyebrow text-champagne">{t.header.menu}</span>
              <button type="button" onClick={() => setOpen(false)} className="eyebrow h-10" aria-label={t.header.closeMenu}>
                {t.header.close}
              </button>
            </div>
            <nav aria-label="Mobile" className="flex flex-1 flex-col justify-center px-6">
              <ul className="space-y-3">
                {mainNav.map((item, i) => (
                  <motion.li
                    key={item.href}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 + i * 0.06, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link href={item.href} className="font-display text-[2.6rem] leading-tight">
                      {t.nav[item.key]}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <div className="flex flex-wrap gap-6 border-t border-ivory/15 px-6 py-6 text-sm">
              <Link href="/shop">{t.header.search}</Link>
              <Link href={user ? "/account" : "/login"}>{user ? t.header.account : t.header.signIn}</Link>
              {isAdmin && <Link href="/admin">{t.header.admin}</Link>}
              <LocaleSwitcher className="ml-auto" />
              <a href={siteConfig.instagramUrl} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Badge({ n, light }: { n: number; light: boolean }) {
  return (
    <span
      className={`absolute -right-0.5 -top-0.5 flex h-[1.05rem] min-w-[1.05rem] items-center justify-center rounded-full px-1 text-[0.6rem] font-semibold leading-none ${
        light ? "bg-ivory text-charcoal" : "bg-charcoal text-ivory"
      }`}
    >
      {n > 99 ? "99+" : n}
    </span>
  );
}

function HeaderIcon({ href, label, children, className = "" }: { href: string; label: string; children: React.ReactNode; className?: string }) {
  return (
    <Link href={href} aria-label={label} className={`relative flex h-10 w-10 items-center justify-center rounded-full transition-opacity duration-300 hover:opacity-60 ${className}`}>
      {children}
    </Link>
  );
}
