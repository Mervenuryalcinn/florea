"use client";

import { useSyncExternalStore } from "react";
import { PRODUCT_BY_SLUG, arrangementSpecs, getStem, specFor } from "@/lib/catalog/products";
import { RIBBONS, WRAPPINGS, bouquetPrice, shippingFor, type RibbonKey, type WrappingKey } from "@/lib/catalog/pricing";
import type { FlowerSpec } from "@/lib/catalog/types";
import { livePrice } from "./live";

export type CustomStem = { slug: string; color: string; count: number };

export type CartItem =
  | { id: string; type: "stem"; slug: string; color: string; quantity: number }
  | { id: string; type: "bouquet"; slug: string; color: string; size: number; quantity: number }
  | { id: string; type: "arrangement"; slug: string; quantity: number }
  | { id: string; type: "custom"; stems: CustomStem[]; wrapping: WrappingKey; ribbon: RibbonKey; quantity: number };

export type CartState = {
  items: CartItem[];
  /** Hand-tie all single stems into one bouquet at checkout. */
  tie: { enabled: boolean; wrapping: WrappingKey; ribbon: RibbonKey };
};

const KEY = "florea-cart-v1";
const EMPTY: CartState = { items: [], tie: { enabled: false, wrapping: "kraft", ribbon: "champagne" } };

let state: CartState = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CartState;
      // Drop anything no longer in the catalogue.
      parsed.items = (parsed.items ?? []).filter((i) =>
        i.type === "custom" ? i.stems.every((s) => getStem(s.slug)) : Boolean(PRODUCT_BY_SLUG[i.slug]),
      );
      state = { ...EMPTY, ...parsed };
    }
  } catch {
    state = EMPTY;
  }
}

function commit(next: CartState) {
  state = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage may be unavailable (private mode) — the cart still works in memory */
  }
  listeners.forEach((l) => l());
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) {
      loaded = false;
      load();
      listeners.forEach((l) => l());
    }
  });
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const getSnapshot = () => {
  load();
  return state;
};
const getServerSnapshot = () => EMPTY;

export function useCart() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

const uid = () => Math.random().toString(36).slice(2, 10);
type NewItem =
  | Omit<Extract<CartItem, { type: "stem" }>, "id">
  | Omit<Extract<CartItem, { type: "bouquet" }>, "id">
  | Omit<Extract<CartItem, { type: "arrangement" }>, "id">
  | Omit<Extract<CartItem, { type: "custom" }>, "id">;

function sameLine(a: CartItem, b: NewItem) {
  if (a.type !== b.type) return false;
  if (a.type === "custom") return false;
  if (a.slug !== (b as { slug: string }).slug) return false;
  if (a.type === "stem") return a.color === (b as { color: string }).color;
  if (a.type === "bouquet") return a.color === (b as { color: string }).color && a.size === (b as { size: number }).size;
  return true;
}

export const cart = {
  add(item: NewItem) {
    load();
    const existing = state.items.find((i) => sameLine(i, item));
    if (existing) {
      commit({
        ...state,
        items: state.items.map((i) => (i === existing ? { ...i, quantity: Math.min(20, i.quantity + item.quantity) } : i)),
      });
    } else {
      commit({ ...state, items: [...state.items, { ...item, id: uid() } as CartItem] });
    }
  },
  setQuantity(id: string, quantity: number) {
    commit({
      ...state,
      items: state.items.map((i) => (i.id === id ? { ...i, quantity: Math.max(1, Math.min(20, quantity)) } : i)),
    });
  },
  remove(id: string) {
    commit({ ...state, items: state.items.filter((i) => i.id !== id) });
  },
  setTie(tie: Partial<CartState["tie"]>) {
    commit({ ...state, tie: { ...state.tie, ...tie } });
  },
  clear() {
    commit({ ...EMPTY });
  },
};

/* ───────────── Pricing & description helpers (display only) ───────────── */

export function unitPrice(item: CartItem): number {
  switch (item.type) {
    case "stem": {
      const p = getStem(item.slug);
      return p ? livePrice(p.slug, p.priceMinor) : 0;
    }
    case "bouquet": {
      const p = getStem(item.slug);
      return p ? bouquetPrice(livePrice(p.slug, p.priceMinor), item.size) : 0;
    }
    case "arrangement": {
      const p = PRODUCT_BY_SLUG[item.slug];
      return p ? livePrice(p.slug, p.priceMinor) : 0;
    }
    case "custom":
      return (
        item.stems.reduce((sum, s) => {
          const p = getStem(s.slug);
          return sum + (p ? livePrice(p.slug, p.priceMinor) : 0) * s.count;
        }, 0) +
        (WRAPPINGS.find((w) => w.key === item.wrapping)?.priceMinor ?? 0)
      );
  }
}

export function stemCount(item: CartItem) {
  switch (item.type) {
    case "stem":
      return item.quantity;
    case "bouquet":
      return item.size * item.quantity;
    case "arrangement": {
      const p = PRODUCT_BY_SLUG[item.slug];
      return p?.kind === "arrangement" ? p.stems.reduce((n, s) => n + s.count, 0) * item.quantity : 0;
    }
    case "custom":
      return item.stems.reduce((n, s) => n + s.count, 0) * item.quantity;
  }
}

/** Every flower in the cart as 3D specs — what the bouquet preview draws. */
export function cartSpecs(items: CartItem[], limit = 40): FlowerSpec[] {
  const out: FlowerSpec[] = [];
  for (const item of items) {
    if (item.type === "stem" || item.type === "bouquet") {
      const p = getStem(item.slug);
      if (!p) continue;
      const n = item.type === "stem" ? item.quantity : item.size * item.quantity;
      for (let i = 0; i < n; i++) out.push(specFor(p, item.color));
    } else if (item.type === "arrangement") {
      const p = PRODUCT_BY_SLUG[item.slug];
      if (p?.kind === "arrangement") for (let q = 0; q < item.quantity; q++) out.push(...arrangementSpecs(p));
    } else {
      for (const s of item.stems) {
        const p = getStem(s.slug);
        if (p) for (let i = 0; i < s.count * item.quantity; i++) out.push(specFor(p, s.color));
      }
    }
  }
  return out.slice(0, limit);
}

export function tieFee(state: CartState) {
  const loose = state.items.filter((i) => i.type === "stem").reduce((n, i) => n + i.quantity, 0);
  if (!state.tie.enabled || loose < 3) return 0;
  return WRAPPINGS.find((w) => w.key === state.tie.wrapping)?.priceMinor ?? 0;
}

export function totals(state: CartState) {
  const subtotal = state.items.reduce((sum, i) => sum + unitPrice(i) * i.quantity, 0) + tieFee(state);
  const shipping = shippingFor(subtotal);
  return { subtotal, shipping, total: subtotal + shipping, count: state.items.reduce((n, i) => n + i.quantity, 0) };
}

/**
 * Items as sent to the server's place_order function. If the customer asked us
 * to hand-tie their single stems, those stems become one custom bouquet.
 * Prices are never sent.
 */
export function checkoutPayload(state: CartState) {
  const loose = state.items.filter((i): i is Extract<CartItem, { type: "stem" }> => i.type === "stem");
  const looseCount = loose.reduce((n, i) => n + i.quantity, 0);
  const tie = state.tie.enabled && looseCount >= 3 && looseCount <= 40;
  const payload: Record<string, unknown>[] = [];
  for (const i of state.items) {
    if (tie && i.type === "stem") continue;
    if (i.type === "stem") payload.push({ type: "stem", slug: i.slug, color: i.color, quantity: i.quantity });
    else if (i.type === "bouquet") payload.push({ type: "bouquet", slug: i.slug, color: i.color, size: i.size, quantity: i.quantity });
    else if (i.type === "arrangement") payload.push({ type: "arrangement", slug: i.slug, quantity: i.quantity });
    else payload.push({ type: "custom", stems: i.stems, wrapping: i.wrapping, ribbon: i.ribbon, quantity: i.quantity });
  }
  if (tie) {
    payload.push({
      type: "custom",
      stems: loose.map((i) => ({ slug: i.slug, color: i.color, count: i.quantity })),
      wrapping: state.tie.wrapping,
      ribbon: state.tie.ribbon,
      quantity: 1,
    });
  }
  return payload;
}

export function ribbonColor(key: string) {
  return RIBBONS.find((r) => r.key === key)?.color ?? "#c4a77d";
}
export function wrappingInfo(key: string) {
  return WRAPPINGS.find((w) => w.key === key) ?? WRAPPINGS[0];
}
