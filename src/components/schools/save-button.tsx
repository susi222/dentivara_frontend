"use client";

import { Star } from "lucide-react";
import type { SchoolSummary } from "@/lib/schools/types";
import { useSavedSchools } from "./saved-schools";

/**
 * Saves a school to the user's Saved list, or removes it. "icon" is a bare star; "outline" is
 * the labelled button on school rows; "hero" is the labelled button on the details banner.
 */
export function SaveButton({
  school,
  variant = "icon",
}: {
  school: SchoolSummary;
  variant?: "icon" | "outline" | "hero";
}) {
  const { status, isSaved, isBusy, toggle } = useSavedSchools();
  const saved = isSaved(school.slug);
  // While the server saves it: "Saving…" / "Removing…", and it can't be pressed again.
  const working = isBusy(school.slug);
  const word = working
    ? saved
      ? "Saving…"
      : "Removing…"
    : saved
      ? "Saved"
      : "Save";
  // A toggle keeps one name; aria-pressed tells screen readers whether it is saved.
  const label = `Save ${school.name}`;
  const star = (
    <Star
      aria-hidden="true"
      className="size-[18px]"
      fill={saved ? "currentColor" : "none"}
    />
  );

  if (variant === "hero") {
    return (
      <button
        type="button"
        onClick={() => void toggle(school)}
        disabled={status !== "ready" || working}
        aria-busy={working}
        aria-pressed={saved}
        aria-label={label}
        className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-5 py-2 text-sm font-semibold transition-colors disabled:opacity-60 ${
          saved
            ? "text-ink-950 border-amber-300 bg-amber-100 hover:bg-amber-50 [&_svg]:stroke-amber-600 [&_svg]:text-amber-400"
            : "border-ink-200 text-ink-900 hover:bg-ink-100 bg-white"
        }`}
      >
        {star}
        {word}
      </button>
    );
  }

  if (variant === "outline") {
    return (
      <button
        type="button"
        onClick={() => void toggle(school)}
        disabled={status !== "ready" || working}
        aria-busy={working}
        aria-pressed={saved}
        aria-label={label}
        className={`relative z-10 inline-flex min-h-11 items-center sm:min-h-10 gap-1.5 rounded-xl border px-4 text-sm font-semibold transition-colors disabled:opacity-40 ${
          saved
            ? "text-ink-950 border-amber-300 bg-amber-100 hover:bg-amber-50 [&_svg]:stroke-amber-600 [&_svg]:text-amber-400"
            : "border-ink-200 text-ink-900 bg-white hover:border-amber-400 [&_svg]:text-amber-600"
        }`}
      >
        {star}
        {word}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => void toggle(school)}
      disabled={status !== "ready" || working}
      aria-busy={working}
      aria-pressed={saved}
      aria-label={label}
      title={working ? word : saved ? "Saved" : "Save school"}
      className={`relative z-10 -m-1.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-amber-50 disabled:opacity-40 ${
        saved
          ? "text-amber-400 [&_svg]:stroke-amber-600"
          : "text-ink-600 hover:text-amber-600"
      }`}
    >
      {star}
    </button>
  );
}
