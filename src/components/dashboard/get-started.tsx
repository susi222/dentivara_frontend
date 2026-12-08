"use client";

import {
  ArrowRight,
  Check,
  ChevronRight,
  ExternalLink,
  Rocket,
  X,
} from "lucide-react";
import Link from "next/link";
import { Fragment, useEffect, useState } from "react";
import { CAAPID_URL } from "@/content/caapid";
import { api } from "@/lib/profile/api";
import type { Application, Profile, Readiness } from "@/lib/profile/types";

const HIDDEN_KEY = "dentivara:get-started-hidden";

type Progress = {
  email: string;
  firstName: string;
  percent: number;
  applications: number;
  applied: boolean;
  tracking: boolean;
};

type Step = {
  /** Short name for the strip. */
  title: string;
  /** What to do, shown while this is the current step. */
  description: string;
  done: boolean;
  /** Shown as a tooltip once the step is done. */
  doneText: string;
  action: { label: string; href: string; external?: boolean };
};

function steps(p: Progress): Step[] {
  return [
    {
      title: "My Requirements",
      description:
        "Tell us about your exams, TOEFL, credential evaluation and documents (about 2 minutes). Your readiness is worked out from it.",
      done: p.percent > 0,
      doneText: `My Requirements: ${p.percent}% ready`,
      action: { label: "Go to My Requirements", href: "/preparation" },
    },
    {
      title: "Choose schools",
      description:
        "Open a school, check its requirements and your readiness, then choose Add to Apply & Track.",
      done: p.applications > 0,
      doneText: `${p.applications} ${p.applications === 1 ? "school" : "schools"} in Apply & Track`,
      action: { label: "Browse schools", href: "#schools-heading" },
    },
    {
      title: "Apply on CAAPID",
      description:
        "Submit your applications and pay the fees on CAAPID (ADEA's application service, not DentiVara), then mark the school as applied here.",
      done: p.applied,
      doneText: "You've applied to at least one school",
      action: { label: "Open CAAPID", href: CAAPID_URL, external: true },
    },
    {
      title: "Track progress",
      description:
        "As schools invite you, interview you and decide, tick each step in Apply & Track. Interview Prep explains the interview, bench test and Kira.",
      done: p.tracking,
      doneText: "You're tracking your applications",
      action: { label: "Go to Apply & Track", href: "/applications" },
    },
  ];
}

function readHidden(email: string): boolean {
  try {
    return localStorage.getItem(HIDDEN_KEY) === email;
  } catch {
    return false; // storage unavailable (private mode): show the guide
  }
}

/**
 * "Get started" strip on the dashboard for new users: the four steps in one row, each ticked off
 * from the user's own data (profile and applications), with only the current step explained.
 * When everything is done it starts folded to a one-line "All 4 steps done" strip. Hiding it
 * leaves the same one-line reminder with a "Show guide" button, so it can always be brought back.
 */
export function GetStarted() {
  const [progress, setProgress] = useState<Progress | null>(null);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      api<{ profile: Profile; readiness: Readiness }>("/api/profile", {
        signal: controller.signal,
      }),
      api<{ applications: Application[] }>("/api/applications", {
        signal: controller.signal,
      }),
    ])
      .then(([{ profile, readiness }, { applications }]) => {
        const next: Progress = {
          email: profile.email,
          firstName: profile.firstName,
          percent: readiness.percent,
          applications: applications.length,
          applied: applications.some((a) => a.application.submitted),
          tracking: applications.some(
            ({ application: a }) =>
              a.invited ||
              a.interviewPrep ||
              a.mockInterview ||
              a.benchPrep ||
              a.benchMock ||
              a.interviewAttended ||
              a.decision !== null,
          ),
        };
        setProgress(next);
        // Once every step is done the guide starts folded; "Show guide" opens it again.
        const allDone = steps(next).every((step) => step.done);
        setHidden(allDone || readHidden(profile.email));
      })
      .catch((error: unknown) => {
        // The guide is optional: if it can't load, the dashboard works without it.
        if (!controller.signal.aborted) console.error(error);
      });
    return () => controller.abort();
  }, []);

  if (!progress) return null;
  const list = steps(progress);
  const doneCount = list.filter((s) => s.done).length;
  // When every step is done the strip stays, all ticked, pointing to My applications.
  const allDone = doneCount === list.length;
  const currentIndex = list.findIndex((s) => !s.done);
  const current: Step = allDone
    ? {
        title: "All done",
        description:
          "You've completed every step. Keep ticking each school's progress in Apply & Track as interviews and decisions come in.",
        done: true,
        doneText: "",
        action: { label: "Go to Apply & Track", href: "/applications" },
      }
    : list[currentIndex];

  function hide() {
    setHidden(true);
    try {
      localStorage.setItem(HIDDEN_KEY, progress!.email);
    } catch {
      // Not remembered without storage; hidden for this visit only.
    }
  }

  function show() {
    setHidden(false);
    try {
      localStorage.removeItem(HIDDEN_KEY);
    } catch {
      // Nothing was stored.
    }
  }

  // Hidden: a one-line reminder with the progress, and a way to bring the guide back.
  if (hidden) {
    return (
      <div className="border-aqua-300/70 from-aqua-50/90 shadow-soft flex items-center gap-x-3 rounded-2xl border bg-gradient-to-r to-white/80 px-4 py-3 sm:px-5">
        <Rocket aria-hidden="true" className="text-aqua-700 size-5 shrink-0" />
        <span className="text-ink-950 shrink-0 font-semibold sm:text-[17px]">
          Get started
        </span>
        <span className="text-ink-600 min-w-0 truncate text-sm sm:text-[15px]">
          {allDone
            ? `All ${list.length} steps done`
            : `${doneCount} of ${list.length} done · Next: ${current.title}`}
        </span>
        <button
          type="button"
          onClick={show}
          className="text-aqua-700 hover:text-ink-950 ml-auto inline-flex min-h-9 shrink-0 items-center rounded-full font-semibold sm:underline sm:underline-offset-4"
        >
          <span className="sr-only sm:not-sr-only">Show guide</span>
          <ChevronRight aria-hidden="true" className="size-5 sm:hidden" />
        </button>
      </div>
    );
  }

  return (
    <section
      aria-labelledby="get-started-title"
      className="border-aqua-300/70 from-aqua-50 shadow-soft rounded-2xl border bg-gradient-to-r to-white px-4 py-4 sm:px-5"
    >
      {/* Title, progress and hide */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h2
          id="get-started-title"
          className="text-ink-950 flex items-center gap-2 text-base font-semibold tracking-tight"
        >
          <span className="bg-aqua-700 flex size-7 items-center justify-center rounded-lg text-white">
            <Rocket aria-hidden="true" className="size-4" />
          </span>
          {progress.firstName
            ? `Get started, ${progress.firstName}`
            : "Get started"}
        </h2>
        <span className="text-ink-700 text-sm font-semibold">
          {doneCount} of {list.length} done
        </span>
        <div
          aria-hidden="true"
          className="bg-aqua-100 hidden h-1.5 min-w-24 flex-1 overflow-hidden rounded-full sm:block"
        >
          <div
            className="bg-aqua-600 h-full rounded-full transition-[width] duration-700"
            style={{ width: `${(doneCount / list.length) * 100}%` }}
          />
        </div>
        <button
          type="button"
          onClick={hide}
          aria-label="Hide the Get started guide"
          className="text-ink-600 hover:text-ink-950 ml-auto inline-flex min-h-8 items-center gap-1 rounded-full px-2 text-sm font-semibold"
        >
          <X aria-hidden="true" className="size-4" />
          Hide
        </button>
      </div>

      {/* The four steps in one row */}
      <ol className="relative mt-3 flex items-center gap-1.5 sm:gap-2">
        {list.map((step, i) => {
          const isCurrent = i === currentIndex;
          return (
            <Fragment key={step.title}>
              {i > 0 && (
                <li
                  aria-hidden="true"
                  className={`h-0.5 min-w-3 flex-1 rounded-full ${
                    list[i - 1].done ? "bg-aqua-600" : "bg-ink-200"
                  }`}
                />
              )}
              <li
                aria-current={isCurrent ? "step" : undefined}
                title={step.done ? step.doneText : undefined}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full py-1 pl-1 text-sm whitespace-nowrap ${
                  isCurrent ? "pr-3" : "pr-1 sm:pr-3"
                } ${
                  isCurrent
                    ? "bg-aqua-700 font-semibold text-white"
                    : step.done
                      ? "text-aqua-700 font-medium"
                      : "text-ink-600"
                }`}
              >
                <span
                  className={`flex size-6 items-center justify-center rounded-full text-xs font-bold ${
                    step.done
                      ? "bg-aqua-600 text-white"
                      : isCurrent
                        ? "text-aqua-700 bg-white"
                        : "bg-ink-100 text-ink-700"
                  }`}
                >
                  {step.done ? (
                    <Check
                      aria-hidden="true"
                      className="size-3.5"
                      strokeWidth={3}
                    />
                  ) : (
                    i + 1
                  )}
                </span>
                <span className={isCurrent ? "" : "sr-only sm:not-sr-only"}>
                  {step.title}
                </span>
                <span className="sr-only">
                  {step.done
                    ? ` (done: ${step.doneText})`
                    : isCurrent
                      ? " (do this next)"
                      : ""}
                </span>
              </li>
            </Fragment>
          );
        })}
      </ol>

      {/* Only the current step is explained */}
      <div className="border-aqua-100 mt-3 flex flex-col gap-3 border-t pt-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-ink-700 min-w-0 flex-1 text-sm leading-snug">
          <span className="text-ink-950 font-semibold">
            {allDone ? "All done: " : "Next: "}
          </span>
          {current.description}
        </p>
        {current.action.external ? (
          <a
            href={current.action.href}
            target="_blank"
            rel="noopener noreferrer"
            className={actionClass}
          >
            {current.action.label}
            <ExternalLink aria-hidden="true" className="size-3.5" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        ) : (
          <Link href={current.action.href} className={actionClass}>
            {current.action.label}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        )}
      </div>
    </section>
  );
}

const actionClass =
  "bg-aqua-700 hover:bg-ink-900 inline-flex min-h-10 shrink-0 items-center gap-1.5 self-start rounded-full px-4 text-sm font-semibold text-white transition-colors sm:self-auto";
