"use client";

import { Lock, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useSyncExternalStore } from "react";

/**
 * The "Upgrade to do this" dialog. Anything the Free plan can't do answers 402 from the server;
 * `upgradeNeeded(res)` reads the server's message and opens this dialog with it. Mounted once
 * in the app header, so every signed-in page has it.
 */
let message: string | null = null;
const listeners = new Set<() => void>();

function set(next: string | null) {
  message = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const FALLBACK = "This is part of the paid plans. Upgrade to use it.";

/** Opens the upgrade dialog with this message. */
export function showUpgrade(text = FALLBACK) {
  set(text);
}

/**
 * True (and the dialog opens) when the response is the server's "upgrade required" answer; use
 * it before treating a response as an error.
 */
export async function upgradeNeeded(res: Response): Promise<boolean> {
  if (res.status !== 402) return false;
  const body = (await res
    .clone()
    .json()
    .catch(() => null)) as { error?: string } | null;
  showUpgrade(body?.error || FALLBACK);
  return true;
}

export function UpgradePrompt() {
  const current = useSyncExternalStore(
    subscribe,
    () => message,
    () => null,
  );
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (current && !dialog.open) dialog.showModal();
    if (!current && dialog.open) dialog.close();
  }, [current]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="upgrade-title"
      onClose={() => set(null)}
      onClick={(event) => {
        // A click on the dimmed backdrop (the dialog itself, outside its box) closes it.
        if (event.target === event.currentTarget) set(null);
      }}
      className="shadow-lift m-auto w-[min(26rem,calc(100%-2.5rem))] rounded-3xl bg-white p-0 backdrop:bg-black/40"
    >
      <div className="relative p-6 text-center">
        <button
          type="button"
          onClick={() => set(null)}
          aria-label="Close"
          className="text-ink-600 hover:bg-ink-100 absolute top-3 right-3 inline-flex size-10 items-center justify-center rounded-full"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <Lock aria-hidden="true" className="size-6" />
        </span>
        <h2
          id="upgrade-title"
          className="font-display text-ink-950 mt-4 text-xl font-medium"
        >
          Upgrade to continue
        </h2>
        <p className="text-ink-700 mt-2 text-sm">{current}</p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link
            href="/plan"
            onClick={() => set(null)}
            className="bg-ink-900 hover:bg-ink-800 inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-semibold text-white"
          >
            See plans
          </Link>
          <button
            type="button"
            onClick={() => set(null)}
            className="border-ink-200 text-ink-900 hover:bg-ink-100 inline-flex min-h-11 items-center justify-center rounded-full border px-5 text-sm font-semibold"
          >
            Not now
          </button>
        </div>
      </div>
    </dialog>
  );
}
