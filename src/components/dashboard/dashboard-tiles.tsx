"use client";

import Link from "next/link";
import { useInterviewReadiness } from "@/components/interview-prep/use-interview-readiness";
import { readinessStatus } from "@/components/readiness/readiness-badge";
import { ReadinessRing } from "@/components/readiness/readiness-ring";
import { FreeReadinessNote } from "@/components/plans/free-readiness-note";
import { useDashboard } from "./dashboard-data";

/** How far along interview or bench test practice is. */
function practiceStatus(percent: number): string {
  if (percent <= 0) return "Not started";
  if (percent < 100) return "In progress";
  return "Complete";
}

/**
 * The dashboard's three scores as large rings side by side, no boxes: readiness, interview and
 * bench test, each in its own colour with a soft glow, and a word for how far along it is. Each
 * opens the page where it can be improved.
 */
export function DashboardTiles() {
  const state = useDashboard();
  const readiness = state.status === "ready" ? state.data.readiness : null;
  const interview = useInterviewReadiness().readiness;
  const done = readiness?.steps.filter((s) => s.state === "done").length ?? 0;
  const started =
    readiness?.steps.filter((s) => s.state === "in_progress").length ?? 0;

  const scores = [
    {
      name: "Readiness",
      percent: readiness?.percent ?? 0,
      // "1 in progress" too: a partly done step already counts in the %, so "2%" next to
      // "0 of 6 done" alone looked wrong (QA UI/UX report, Dec 2026).
      note: readiness
        ? `${done} of ${readiness.steps.length} done${started ? ` · ${started} in progress` : ""}`
        : " ",
      href: "/preparation",
      colors: ["#38bdf8", "#0369a1"] as [string, string],
      glow: "bg-sky-300/60",
      track: "#e0f2fe",
      accent: "text-sky-700",
    },
    {
      name: "Interview",
      percent: interview?.percent ?? 0,
      note: "",
      href: "/interview-prep",
      colors: ["#a78bfa", "#6d28d9"] as [string, string],
      glow: "bg-violet-300/60",
      track: "#ede9fe",
      accent: "text-violet-700",
    },
    {
      name: "Bench test",
      percent: interview?.bench.percent ?? 0,
      note: "",
      href: "/interview-prep",
      colors: ["#fbbf24", "#d97706"] as [string, string],
      glow: "bg-amber-300/60",
      track: "#fef3c7",
      accent: "text-amber-700",
    },
  ];

  return (
    <>
      <ul
        aria-label="Your scores"
        className="grid grid-cols-3 gap-2 py-2 sm:gap-6"
      >
        {scores.map((s) => (
          <li key={s.name}>
            <Link
              href={s.href}
              className="group flex flex-col items-center rounded-3xl px-1 py-2 text-center"
            >
              <span className="relative grid place-items-center">
                {/* A soft glow in the score's colour behind the ring. */}
                <span
                  aria-hidden="true"
                  className={`absolute inset-2 rounded-full blur-2xl transition-opacity group-hover:opacity-100 sm:opacity-80 ${s.glow}`}
                />
                <span className="relative rounded-full bg-white/80 p-1.5 shadow-[0_14px_30px_-18px_rgb(11_53_80/0.7)] transition-transform duration-300 group-hover:scale-105">
                  <span className="sm:hidden">
                    <ReadinessRing
                      percent={s.percent}
                      size={84}
                      label=""
                      headingFont
                      colors={s.colors}
                      track={s.track}
                    />
                  </span>
                  <span className="max-sm:hidden">
                    <ReadinessRing
                      percent={s.percent}
                      size={112}
                      label=""
                      headingFont
                      colors={s.colors}
                      track={s.track}
                    />
                  </span>
                </span>
              </span>
              <span className="text-ink-950 group-hover:text-aqua-700 mt-3 font-semibold transition-colors sm:text-lg">
                {s.name}
              </span>
              <span className={`text-xs font-semibold sm:text-sm ${s.accent}`}>
                {s.name === "Readiness"
                  ? readinessStatus(s.percent)
                  : practiceStatus(s.percent)}
              </span>
              {s.note && (
                <span className="text-ink-600 mt-0.5 block text-xs sm:text-sm">
                  {s.note}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
      {readiness && (
        <FreeReadinessNote
          steps={readiness.steps}
          className="mx-auto mt-2 max-w-xl"
        />
      )}
    </>
  );
}
