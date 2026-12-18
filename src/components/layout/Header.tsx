"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Logo } from "./Logo";
import { BagIcon, HeartIcon, SearchIcon, UserIcon } from "./Icons";
import { mainNav, siteConfig } from "@/lib/site";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  // Hide the bar while scrolling down, reveal it when scrolling up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 160 && y > last + 2);
      if (y < last - 2) setHidden(false);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {/* The bar blends against whatever scene is behind it, so it stays legible
          on ivory, forest-green and chocolate backgrounds alike. */}
      <header
        className={`fixed inset-x-0 top-0 z-50 text-ivory mix-blend-difference transition-transform duration-700 ease-[var(--ease-luxe)] ${
          hidden && !open ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        <div className="mx-auto grid h-[var(--header-h)] max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center px-5 md:px-10">
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex gap-7 text-[0.72rem] uppercase tracking-[0.2em]">
              {mainNav.slice(1).map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="link-line pb-1">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex h-10 w-10 items-center justify-start lg:hidden"
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            <span className="flex w-6 flex-col gap-[6px]">
              <span className="h-px w-6 bg-current" />
              <span className="h-px w-4 bg-current" />
            </span>
          </button>

          <Logo />

          <div className="flex items-center justify-end gap-1 md:gap-3">
            <HeaderIcon href="/search" label="Search" className="hidden sm:flex">
              <SearchIcon />
            </HeaderIcon>
            <HeaderIcon href="/account" label="Account" className="hidden sm:flex">
              <UserIcon />
            </HeaderIcon>
            <HeaderIcon href="/wishlist" label="Wishlist">
              <HeartIcon />
            </HeaderIcon>
            <HeaderIcon href="/cart" label="Shopping bag">
              <BagIcon />
            </HeaderIcon>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-[60] flex flex-col bg-forest text-ivory"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex h-[var(--header-h)] items-center justify-between px-5">
              <span className="eyebrow text-champagne">Menu</span>
              <button type="button" onClick={() => setOpen(false)} className="eyebrow h-10" aria-label="Close menu">
                Close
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
                      {item.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <div className="flex gap-6 border-t border-ivory/15 px-6 py-6 text-sm">
              <Link href="/search">Search</Link>
              <Link href="/account">Account</Link>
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

function HeaderIcon({
  href,
  label,
  children,
  className = "",
}: {
  href: string;
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={`flex h-10 w-10 items-center justify-center rounded-full transition-opacity duration-300 hover:opacity-60 ${className}`}
    >
      {children}
    </Link>
  );
}
