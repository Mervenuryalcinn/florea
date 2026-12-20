"use client";

import { useEffect, useSyncExternalStore } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { PRODUCT_BY_SLUG } from "@/lib/catalog/products";

/**
 * Wishlist: kept in the browser for guests and synced to the account
 * (public.wishlist_items) once the customer signs in.
 */
const KEY = "florea-wishlist-v1";
let slugs: string[] = [];
let loaded = false;
let userId: string | null = null;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    slugs = (JSON.parse(window.localStorage.getItem(KEY) ?? "[]") as string[]).filter((s) => PRODUCT_BY_SLUG[s]);
  } catch {
    slugs = [];
  }
}
function commit(next: string[]) {
  slugs = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(slugs));
  } catch {}
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const EMPTY: string[] = [];

export function useWishlist() {
  return useSyncExternalStore(
    subscribe,
    () => {
      load();
      return slugs;
    },
    () => EMPTY,
  );
}

export const wishlist = {
  async toggle(slug: string) {
    load();
    const has = slugs.includes(slug);
    commit(has ? slugs.filter((s) => s !== slug) : [...slugs, slug]);
    if (!userId) return;
    const supabase = supabaseBrowser();
    if (has) await supabase.from("wishlist_items").delete().eq("user_id", userId).eq("product_slug", slug);
    else await supabase.from("wishlist_items").upsert({ user_id: userId, product_slug: slug });
  },
};

/** Mount once (in the header): merges the local list with the account's list after sign-in. */
export function useWishlistSync() {
  useEffect(() => {
    const supabase = supabaseBrowser();
    const sync = async (id: string | null) => {
      userId = id;
      if (!id) return;
      load();
      const { data } = await supabase.from("wishlist_items").select("product_slug");
      const remote = (data ?? []).map((r: { product_slug: string }) => r.product_slug);
      const missing = slugs.filter((s) => !remote.includes(s));
      if (missing.length) await supabase.from("wishlist_items").upsert(missing.map((s) => ({ user_id: id, product_slug: s })));
      commit([...new Set([...remote, ...slugs])].filter((s) => PRODUCT_BY_SLUG[s]));
    };
    supabase.auth.getUser().then(({ data }) => sync(data.user?.id ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, session) => {
      if (session?.user?.id !== userId) sync(session?.user?.id ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);
}
