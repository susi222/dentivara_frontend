"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore } from "react";

const STORAGE_KEY = "dentivara:school-list-url";
const DEFAULT_HREF = "/schools";

/** Called by the school list so "All schools" links return to the same search and filters. */
export function rememberListUrl(url: string) {
  try {
    sessionStorage.setItem(STORAGE_KEY, url);
  } catch {
    // Storage can be unavailable (private mode); the link then falls back to /schools.
  }
}

function savedListUrl(): string {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    // Only the school list's own addresses, never an arbitrary stored value.
    return saved?.startsWith(`${DEFAULT_HREF}?`) ? saved : DEFAULT_HREF;
  } catch {
    return DEFAULT_HREF;
  }
}

// The value only changes on the school list, so there is nothing to subscribe to.
const subscribe = () => () => {};

/** Link back to the school list; `onDark` is the light version for dark banners. */
export function BackToList({ onDark = false }: { onDark?: boolean }) {
  const href = useSyncExternalStore(
    subscribe,
    savedListUrl,
    () => DEFAULT_HREF,
  );
  return (
    <Link
      href={href}
      className={`inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold ${
        onDark
          ? "text-ink-200 hover:text-white"
          : "text-ink-700 hover:text-ink-900"
      }`}
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      All schools
    </Link>
  );
}
