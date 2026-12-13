"use client";

import { RotateCw } from "lucide-react";
import { Notice } from "@/components/auth/notice";

/**
 * Shown when data still couldn't be loaded after several tries (see lib/load.ts): what is
 * missing, why, and a button to try again. Without `onRetry` the button reloads the page; the
 * filters and selected schools are in its address, so they are kept.
 */
export function LoadError({
  what,
  onRetry,
}: {
  /** Completes "We couldn't load …", e.g. "your saved schools". */
  what: string;
  onRetry?: () => void;
}) {
  // Only ever shown after loading in the browser, so `navigator` exists.
  const offline = typeof navigator !== "undefined" && !navigator.onLine;
  return (
    <div className="space-y-3">
      <Notice tone="error">
        We couldn&apos;t load {what}.{" "}
        {offline
          ? "You seem to be offline. Check your internet connection and try again."
          : "The server is busy right now. Please wait a few seconds and try again."}
      </Notice>
      <button
        type="button"
        onClick={onRetry ?? (() => window.location.reload())}
        className="bg-aqua-700 hover:bg-ink-900 inline-flex min-h-10 items-center gap-2 rounded-full px-5 text-sm font-semibold text-white"
      >
        <RotateCw aria-hidden="true" className="size-4" />
        Try again
      </button>
    </div>
  );
}
