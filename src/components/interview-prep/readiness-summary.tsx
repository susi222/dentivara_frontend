"use client";

import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { ReadinessRing } from "@/components/readiness/readiness-ring";
import { prepHref } from "./prep-pages";
import { useInterviewReadiness } from "./use-interview-readiness";

/**
 * The interview readiness score on the overview page: the ring, one tick per question type, and
 * a link to the questions checklist.
 */
export function ReadinessSummary() {
  const { readiness } = useInterviewReadiness();
  return (
    <section
      aria-labelledby="interview-readiness-title"
      className="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-3xl border border-white/80 bg-white/75 p-5 shadow-[0_16px_36px_-20px_rgb(11_61_53/0.5)] backdrop-blur sm:p-6"
    >
      {readiness ? (
        <ReadinessRing percent={readiness.percent} size={96} />
      ) : (
        <div
          aria-hidden="true"
          className="bg-aqua-100 size-24 animate-pulse rounded-full"
        />
      )}
      <div className="min-w-0 flex-1 basis-56">
        <h2
          id="interview-readiness-title"
          className="font-display text-ink-950 text-2xl font-semibold tracking-tight"
        >
          Interview Prep
        </h2>
        <p className="text-ink-700 mt-0.5 text-sm" aria-live="polite">
          {!readiness
            ? "Loading…"
            : readiness.ready.length === readiness.total
              ? "All 6 question types ready. Good luck!"
              : `${readiness.ready.length} of ${readiness.total} question types ready`}
        </p>
        {readiness && (
          <span aria-hidden="true" className="mt-3 flex gap-2">
            {Array.from({ length: readiness.total }, (_, i) => (
              <span
                key={i}
                className={`grid size-6 place-items-center rounded-full ${
                  i < readiness.ready.length
                    ? "bg-aqua-600 text-white"
                    : "border-ink-200 border-2 bg-white"
                }`}
              >
                {i < readiness.ready.length && (
                  <Check className="size-3.5" strokeWidth={3} />
                )}
              </span>
            ))}
          </span>
        )}
      </div>
      <Link
        href={prepHref("questions")}
        className="bg-aqua-700 hover:bg-ink-900 inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold text-white shadow-[0_10px_20px_-10px_rgb(11_61_53/0.6)]"
      >
        {readiness && readiness.ready.length > 0 ? "Continue" : "Start"}
        <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </section>
  );
}
