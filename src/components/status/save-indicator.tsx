import { CloudCheck, LoaderCircle } from "lucide-react";

/** Where saving stands: nothing changed yet, a change being saved, or every change saved. */
export type SaveState = "idle" | "saving" | "saved";

/**
 * "Saving…" while a change is being saved, then "All changes saved", announced to screen
 * readers. Shows nothing before the first change; a failed save has its own message.
 */
export function SaveIndicator({
  state,
  className = "",
}: {
  state: SaveState;
  className?: string;
}) {
  return (
    <p aria-live="polite" className={`min-h-5 text-sm ${className}`}>
      {state === "saving" ? (
        <span className="text-ink-600 inline-flex items-center gap-1.5">
          <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
          Saving…
        </span>
      ) : state === "saved" ? (
        <span className="text-aqua-700 inline-flex items-center gap-1.5 font-semibold">
          <CloudCheck aria-hidden="true" className="size-4" />
          All changes saved
        </span>
      ) : null}
    </p>
  );
}
