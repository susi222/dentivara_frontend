"use client";

/**
 * The cart on the My plan page: up to one plan and any single services, kept in this browser
 * (localStorage) until paid. The backend checks it again and sets the prices at checkout.
 */
import { useSyncExternalStore } from "react";
import {
  PLAN_NAMES,
  PRICE_CENTS,
  SERVICE_CARDS,
  type PaidPlanId,
  type ServiceId,
} from "@/content/plans";

export type CartItem = PaidPlanId | ServiceId;

const KEY = "dentivara-cart";
const PLANS: readonly string[] = ["monthly", "yearly", "pro", "premium"];

export function isPlanItem(item: CartItem): item is PaidPlanId {
  return PLANS.includes(item);
}

export function cartItemName(item: CartItem): string {
  return isPlanItem(item)
    ? `${PLAN_NAMES[item]} plan`
    : (SERVICE_CARDS.find((s) => s.id === item)?.name ?? item);
}

export function cartTotal(
  items: CartItem[],
  /** Prices that differ from the list (an upgrade, with its credit). */
  prices: Partial<Record<CartItem, number>> = {},
): number {
  return items.reduce(
    (sum, item) => sum + (prices[item] ?? PRICE_CENTS[item]),
    0,
  );
}

/**
 * Adds an item: a plan replaces any plan already in the cart (one plan at a time); an item
 * already there isn't added twice.
 */
export function addToCart(items: CartItem[], item: CartItem): CartItem[] {
  if (items.includes(item)) return items;
  const kept = isPlanItem(item) ? items.filter((i) => !isPlanItem(i)) : items;
  // The plan first, then the services in the order they were added.
  return isPlanItem(item) ? [item, ...kept] : [...kept, item];
}

function parse(raw: string | null): CartItem[] {
  try {
    const saved: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(saved)) return [];
    return saved
      .filter((i): i is CartItem => typeof i === "string" && i in PRICE_CENTS)
      .reduce<CartItem[]>(addToCart, []);
  } catch {
    return [];
  }
}

const EMPTY: CartItem[] = [];
const listeners = new Set<() => void>();
let cached: { raw: string | null; items: CartItem[] } = {
  raw: null,
  items: EMPTY,
};
// Used when the browser has no storage (some private windows): the cart lasts until the page closes.
let memory: string | null = null;

function readRaw(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return memory;
  }
}

function snapshot(): CartItem[] {
  const raw = readRaw();
  if (raw !== cached.raw) cached = { raw, items: raw ? parse(raw) : EMPTY };
  return cached.items;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Another tab changed the cart.
  const sync = (event: StorageEvent) => {
    if (event.key === KEY) listener();
  };
  window.addEventListener("storage", sync);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", sync);
  };
}

function save(next: CartItem[]) {
  const raw = next.length ? JSON.stringify(next) : null;
  memory = raw;
  try {
    if (raw) localStorage.setItem(KEY, raw);
    else localStorage.removeItem(KEY);
  } catch {
    // No storage: kept in memory instead.
  }
  listeners.forEach((listener) => listener());
}

/** The cart and its changes; kept across page loads and in step between tabs. */
export function useCart() {
  const items = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  return {
    items,
    add: (item: CartItem) => save(addToCart(snapshot(), item)),
    remove: (item: CartItem) => save(snapshot().filter((i) => i !== item)),
    clear: () => save([]),
  };
}
