"use client";

import { ArrowRight, LoaderCircle } from "lucide-react";
import { useSyncExternalStore } from "react";
import { buttonClass } from "@/components/ui/button";

const noSubscribe = () => () => {};

/**
 * True once React has hydrated the page in the browser. The auth forms submit through
 * JavaScript (to the backend API), so a click before hydration would be silently lost;
 * the button stays disabled until then, which is usually a fraction of a second.
 */
function useHydrated(): boolean {
  return useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
}

export function SubmitButton({
  pending,
  label,
  pendingLabel,
}: {
  pending: boolean;
  label: string;
  pendingLabel: string;
}) {
  const hydrated = useHydrated();
  const disabled = pending || !hydrated;
  return (
    <button
      type="submit"
      disabled={disabled}
      aria-disabled={disabled}
      className={buttonClass(
        "primary",
        "w-full disabled:cursor-wait disabled:opacity-80",
      )}
    >
      {pending ? (
        <>
          <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
          {pendingLabel}
        </>
      ) : (
        <>
          {label}
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform duration-200 group-hover:translate-x-1"
          />
        </>
      )}
    </button>
  );
}
