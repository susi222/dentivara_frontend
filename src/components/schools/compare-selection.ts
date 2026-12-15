"use client";

import { useMemo, useSyncExternalStore } from "react";

/** A school picked on the school list for comparison. */
export type CompareItem = { slug: string; name: string };

/** The comparison shows exactly two schools. */
export const MAX_COMPARE = 2;

const STORAGE_KEY = "dentivara:compare-selection";
const EMPTY = "[]";

// Kept for the browser tab (sessionStorage), so the selection survives opening a school's
// details and coming back. Falls back to memory when storage is unavailable.
const listeners = new Set<() => void>();
let memory = EMPTY;

function read(): string {
  try {
    return sessionStorage.getItem(STORAGE_KEY) ?? EMPTY;
  } catch {
    return memory;
  }
}

function write(items: CompareItem[]) {
  memory = JSON.stringify(items);
  try {
    sessionStorage.setItem(STORAGE_KEY, memory);
  } catch {
    // Private mode or blocked storage: the in-memory copy is used instead.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Parses stored JSON defensively: anything malformed becomes an empty selection. */
function parse(value: string): CompareItem[] {
  try {
    const data: unknown = JSON.parse(value);
    if (!Array.isArray(data)) return [];
    return data
      .filter(
        (item): item is CompareItem =>
          typeof item?.slug === "string" && typeof item?.name === "string",
      )
      .slice(0, MAX_COMPARE);
  } catch {
    return [];
  }
}

/** Forgets the selection, e.g. on logout so the next user of this tab starts fresh. */
export function clearCompareSelection() {
  write([]);
}

/** The schools selected for comparison, shared by every component that uses this hook. */
export function useCompareSelection() {
  // The server has no selection; the stored one appears right after hydration.
  const raw = useSyncExternalStore(subscribe, read, () => EMPTY);
  const items = useMemo(() => parse(raw), [raw]);

  return {
    items,
    isFull: items.length >= MAX_COMPARE,
    has: (slug: string) => items.some((item) => item.slug === slug),
    toggle(item: CompareItem) {
      if (items.some((i) => i.slug === item.slug)) {
        write(items.filter((i) => i.slug !== item.slug));
      } else if (items.length < MAX_COMPARE) {
        write([...items, item]);
      }
    },
    remove(slug: string) {
      write(items.filter((item) => item.slug !== slug));
    },
    clear() {
      write([]);
    },
  };
}
