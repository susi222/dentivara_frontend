"use client";

import { LoaderCircle } from "lucide-react";
import { useSyncExternalStore } from "react";
import { isWaiting, subscribeToWaiting } from "@/lib/load";

/**
 * A small message at the bottom of the screen while data is slow to arrive or being asked for
 * again (see lib/load.ts). It goes away by itself once the data is in.
 */
export function ServerBusyStatus() {
  const waiting = useSyncExternalStore(
    subscribeToWaiting,
    isWaiting,
    () => false,
  );
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 lg:bottom-6"
    >
      {waiting && (
        <p className="bg-ink-950 shadow-lift flex items-center gap-2.5 rounded-full px-5 py-3 text-sm font-medium text-white">
          <LoaderCircle
            aria-hidden="true"
            className="size-4 shrink-0 animate-spin"
          />
          The server is busy. Still loading, please wait…
        </p>
      )}
    </div>
  );
}
