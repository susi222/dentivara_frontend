"use client";

import {
  ArrowRight,
  Check,
  ChevronDown,
  CircleAlert,
  ExternalLink,
  Plus,
  Send,
  Target,
  UserPen,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ReadinessJourney } from "@/components/readiness/readiness-journey";
import { ReadinessRing } from "@/components/readiness/readiness-ring";
import { ReadinessSteps } from "@/components/readiness/readiness-steps";
import { CAAPID_URL } from "@/content/caapid";
import { LoadError } from "@/components/status/load-error";
import { api, isUpgradeError } from "@/lib/profile/api";
import {
  DECISION_LABELS,
  type ApplicationSteps,
  type Readiness,
} from "@/lib/profile/types";
import { deadline, formatDeadline } from "@/lib/schools/deadline";

type Loaded = { application: ApplicationSteps | null; readiness: Readiness };

type SchoolInfo = {
  slug: string;
  /** "2027-01-29", "--07-31" (yearly) or "": see lib/schools/deadline.ts. */
  deadlineDate: string;
  /** The school's own admissions / program page. */
  programPage: string;
};

/**
 * Two cards for the school page, from one request to GET /api/readiness/:slug:
 * - "How to apply to this school": applying happens on CAAPID; this card adds the school to My
 *   applications, records that the user applied, then points to what comes next.
 * - "Your readiness for this school": the percentage, a journey bar, what needs attention, and the
 *   full checklist (folded away).
 */
export function SchoolReadiness({ school }: { school: SchoolInfo }) {
  const [data, setData] = useState<Loaded | null>(null);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const slug = encodeURIComponent(school.slug);
  const path = `/api/readiness/${slug}`;

  useEffect(() => {
    const controller = new AbortController();
    api<Loaded>(path, { signal: controller.signal })
      .then(setData)
      .catch((e: unknown) => {
        if (controller.signal.aborted) return;
        console.error(e);
        setError(true);
      });
    return () => controller.abort();
  }, [path]);

  /** Runs a change, then reloads so the status is recalculated by the server. */
  async function act(request: () => Promise<void>) {
    setBusy(true);
    try {
      await request();
      setData(await api<Loaded>(path));
    } catch (e) {
      // Free plan limit: the upgrade dialog is already showing.
      if (isUpgradeError(e)) return;
      console.error(e);
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  const addToApplications = () =>
    act(() => api(`/api/applications/${slug}`, { method: "PUT" }));
  const markApplied = () =>
    act(() =>
      api(`/api/applications/${slug}`, {
        method: "PATCH",
        body: { submitted: true },
      }),
    );

  if (error) {
    return (
      <section className="border-ink-100 rounded-2xl border bg-white p-5">
        <LoadError what="your status for this school" />
      </section>
    );
  }
  if (!data) {
    return (
      <div
        aria-label="Loading your status for this school"
        className="border-ink-100 h-64 animate-pulse rounded-2xl border bg-white"
      />
    );
  }

  const { readiness, application } = data;
  const unmet = readiness.steps.filter((s) => s.state === "not_met");

  return (
    <>
      <HowToApply
        school={school}
        application={application}
        nextStep={readiness.nextStep}
        busy={busy}
        onAdd={addToApplications}
        onApplied={markApplied}
      />

      <section
        aria-labelledby="readiness"
        className="border-ink-100 shadow-soft overflow-hidden rounded-2xl border bg-white"
      >
        <h2
          id="readiness"
          className="border-ink-100 text-ink-950 flex items-center gap-2 border-b px-5 py-3.5 text-base font-bold tracking-tight sm:px-6 sm:text-lg"
        >
          <Target aria-hidden="true" className="text-aqua-600 size-[18px]" />
          Your readiness for this school
        </h2>

        <div className="flex flex-wrap items-center gap-5 p-5 sm:px-6">
          <ReadinessRing percent={readiness.percent} size={96} />
          <div className="min-w-0 flex-1 space-y-2">
            <p className="text-ink-700 text-sm leading-relaxed">
              {readiness.nextStep ? (
                <>
                  Next step:{" "}
                  <span className="text-ink-950 font-semibold">
                    {readiness.nextStep}
                  </span>
                </>
              ) : (
                <span className="text-aqua-700 font-semibold">
                  Every step is done for this school.
                </span>
              )}
            </p>
            <p className="text-ink-600 text-xs leading-snug">
              Based on what you&apos;ve entered: the steps you&apos;ve
              completed, not your chance of admission.
            </p>
            {application?.decision && (
              <p className="text-ink-950 text-sm font-semibold">
                Decision: {DECISION_LABELS[application.decision]}
              </p>
            )}
            <Link
              href="/preparation"
              className="border-ink-200 text-ink-900 hover:border-ink-900 inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold"
            >
              <UserPen aria-hidden="true" className="size-4" />
              Update My Requirements
            </Link>
          </div>
        </div>

        <div className="px-5 pb-5 sm:px-6">
          <ReadinessJourney steps={readiness.steps} />
        </div>

        {unmet.length > 0 && (
          <div className="bg-coral-100/60 mx-5 mb-5 rounded-xl p-4 sm:mx-6">
            <p className="text-coral-700 flex items-center gap-1.5 text-sm font-semibold">
              <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
              Needs attention for this school
            </p>
            <ul className="text-coral-700 mt-2 space-y-1 pl-6 text-sm leading-snug">
              {unmet.map((step) => (
                <li key={step.key}>
                  <span className="font-semibold">{step.label}:</span>{" "}
                  {step.note}
                </li>
              ))}
            </ul>
          </div>
        )}

        <button
          type="button"
          onClick={() => setShowAll((v) => !v)}
          aria-expanded={showAll}
          aria-controls="readiness-all-steps"
          className="border-ink-100 text-ink-900 hover:bg-enamel flex min-h-12 w-full items-center justify-between border-t px-5 text-sm font-semibold sm:px-6"
        >
          {showAll ? "Hide steps" : `Show all ${readiness.steps.length} steps`}
          <ChevronDown
            aria-hidden="true"
            className={`size-4 transition-transform ${showAll ? "rotate-180" : ""}`}
          />
        </button>
        {showAll && (
          <div
            id="readiness-all-steps"
            className="border-ink-100 border-t p-3 sm:px-4"
          >
            <ReadinessSteps steps={readiness.steps} />
          </div>
        )}
      </section>
    </>
  );
}

/** When to apply, in words: "before Jun 30, 2026", a passed date, or "by the school's deadline". */
function deadlineSentence(value: string): string {
  const d = deadline(value);
  if (d.status === "upcoming") {
    return d.yearly
      ? `before ${formatDeadline(d)} (the deadline every year)`
      : `before ${formatDeadline(d)}`;
  }
  if (d.status === "passed") {
    return `by the school's deadline (this cycle's, ${formatDeadline(d)}, has passed; check the school's page for the next one)`;
  }
  return "by the school's deadline (check its official page)";
}

const outlineButton =
  "border-ink-200 text-ink-900 hover:border-ink-900 inline-flex min-h-10 items-center gap-1.5 rounded-full border bg-white px-4 text-sm font-semibold";
const solidButton =
  "bg-aqua-700 hover:bg-ink-900 inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-white disabled:opacity-60";

function HowToApply({
  school,
  application,
  nextStep,
  busy,
  onAdd,
  onApplied,
}: {
  school: SchoolInfo;
  application: ApplicationSteps | null;
  nextStep: string | null;
  busy: boolean;
  onAdd: () => void;
  onApplied: () => void;
}) {
  const applied = Boolean(application?.submitted);
  const links = (
    <>
      <a
        href={CAAPID_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={outlineButton}
      >
        Open CAAPID
        <ExternalLink aria-hidden="true" className="size-3.5" />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
      <a
        href={school.programPage}
        target="_blank"
        rel="noopener noreferrer"
        className={outlineButton}
      >
        School&apos;s admissions page
        <ExternalLink aria-hidden="true" className="size-3.5" />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    </>
  );

  return (
    <section
      aria-labelledby="how-to-apply"
      className={`shadow-soft rounded-2xl border p-5 sm:p-6 ${
        applied ? "border-aqua-300 bg-aqua-50" : "border-ink-100 bg-white"
      }`}
    >
      <h2
        id="how-to-apply"
        className="text-ink-950 flex items-center gap-2 text-base font-bold tracking-tight sm:text-lg"
      >
        <Send aria-hidden="true" className="text-aqua-600 size-[18px]" />
        How to apply to this school
      </h2>

      {applied ? (
        <>
          <p className="text-ink-800 mt-2 flex items-start gap-2 text-[15px] leading-relaxed">
            <Check
              aria-hidden="true"
              className="text-aqua-700 mt-1 size-4 shrink-0"
              strokeWidth={3}
            />
            <span>
              You applied through CAAPID.{" "}
              {nextStep ? (
                <>
                  Next:{" "}
                  <span className="text-ink-950 font-semibold">{nextStep}</span>
                  . Tick each step in Apply &amp; Track as it happens.
                </>
              ) : (
                "Every step is done."
              )}
            </span>
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/applications" className={solidButton}>
              Track in Apply &amp; Track
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </>
      ) : (
        <>
          <ol className="text-ink-700 mt-3 space-y-2 text-[15px] leading-relaxed">
            {[
              <>
                Check the admission requirements below and your readiness for
                this school.
              </>,
              <>
                Apply and pay the fees on{" "}
                <span className="text-ink-950 font-semibold">CAAPID</span>,
                ADEA&apos;s application service for internationally trained
                dentists, {deadlineSentence(school.deadlineDate)}. Some schools
                also ask for a supplemental application on their own site.
              </>,
              <>
                Then come back here and mark it as applied, so DentiVara can
                show your next steps.
              </>,
            ].map((text, i) => (
              <li key={i} className="flex gap-3">
                <span className="bg-aqua-50 text-aqua-700 flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold">
                  {i + 1}
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ol>
          <div className="mt-4 flex flex-wrap gap-2">
            {application ? (
              <button
                type="button"
                onClick={onApplied}
                disabled={busy}
                className={solidButton}
              >
                <Check aria-hidden="true" className="size-4" strokeWidth={3} />
                {busy ? "Saving…" : "I've applied on CAAPID"}
              </button>
            ) : (
              <button
                type="button"
                onClick={onAdd}
                disabled={busy}
                className={solidButton}
              >
                <Plus aria-hidden="true" className="size-4" />
                {busy ? "Adding…" : "Add to Apply & Track"}
              </button>
            )}
            {links}
          </div>
          {application && (
            <p className="text-ink-600 mt-3 text-[13px]">
              This school is in{" "}
              <Link
                href="/applications"
                className="text-aqua-700 font-semibold underline underline-offset-2"
              >
                Apply &amp; Track
              </Link>
              . Mark it as applied once you&apos;ve submitted on CAAPID.
            </p>
          )}
        </>
      )}
    </section>
  );
}
