"use client";

import { useEffect, useSyncExternalStore } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

/**
 * Live prices, stock and availability from the database (public.products).
 * The static catalogue provides the defaults; whatever the admin changes in
 * the panel overrides them here, and checkout always uses the database.
 */
export type LiveRow = { price: number; stock: number | null; active: boolean };
type State = { loaded: boolean; rows: Record<string, LiveRow> };

let state: State = { loaded: false, rows: {} };
let started = false;
const listeners = new Set<() => void>();
const SERVER: State = { loaded: false, rows: {} };

async function load() {
  if (started) return;
  started = true;
  const { data, error } = await supabaseBrowser().from("products").select("slug, price_minor, stock, active");
  if (error || !data) {
    started = false;
    return;
  }
  const rows: Record<string, LiveRow> = {};
  for (const r of data as { slug: string; price_minor: number; stock: number | null; active: boolean }[]) {
    rows[r.slug] = { price: r.price_minor, stock: r.stock, active: r.active };
  }
  state = { loaded: true, rows };
  listeners.forEach((l) => l());
}

export function refreshLive() {
  started = false;
  void load();
}

export function useLiveCatalog() {
  useEffect(() => {
    void load();
  }, []);
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => SERVER,
  );
}

/** Current price for a product (database value when loaded, otherwise the catalogue price). */
export function livePrice(slug: string, fallback: number) {
  return state.rows[slug]?.price ?? fallback;
}
export function liveRow(slug: string): LiveRow | undefined {
  return state.rows[slug];
}
