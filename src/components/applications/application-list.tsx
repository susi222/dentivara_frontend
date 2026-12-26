"use client";

import {
  ArrowRight,
  CalendarCheck,
  CircleAlert,
  CircleCheck,
  ClipboardList,
  Hourglass,
  PartyPopper,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Notice } from "@/components/auth/notice";
import { LoadError } from "@/components/status/load-error";
import { ReadinessRing } from "@/components/readiness/readiness-ring";
import { SchoolBadge } from "@/components/schools/school-badge";
import { StatTiles } from "@/components/ui/stat-tiles";
import { api } from "@/lib/profile/api";
import { SaveIndicator } from "@/components/status/save-indicator";
import { FreeReadinessNote } from "@/components/plans/free-readiness-note";
import {
  DECISION_LABELS,
  type Application,
  type ApplicationStepKey,
  type Decision,
} from "@/lib/profile/types";
import { stepShare } from "@/lib/profile/step-share";

type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; applications: Application[] };

/** The "Apply & Track" page: each school's application steps, decision and readiness. */
export function ApplicationList() {
  const [state, setState] = useState<State>({ status: "loading" });
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  // At least one change saved on this visit (for "All changes saved").
  const [saved, setSaved] = useState(false);

  /** Reloads after a change, so every percentage is recalculated by the server. */
  async function reload() {
    const data = await api<{ applications: Application[] }>(
      "/api/applications",
    );
    setState({ status: "ready", applications: data.applications });
  }

  useEffect(() => {
    const controller = new AbortController();
    api<{ applications: Application[] }>("/api/applications", {
      signal: controller.signal,
    })
      .then((data) =>
        setState({ status: "ready", applications: data.applications }),
      )
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error(error);
        setState({ status: "error" });
      });
    return () => controller.abort();
  }, []);

  /**
   * Saves a change. `optimistic` shows it straight away (a tick appears as soon as it is
   * clicked); afterwards the list is reloaded so every percentage is recalculated by the server,
   * which also undoes the change if saving failed.
   */
  async function change(
    slug: string,
    request: () => Promise<void>,
    optimistic?: (item: Application) => Application,
  ) {
    setBusy(slug);
    setFailed(false);
    if (optimistic) {
      setState((current) =>
        current.status === "ready"
          ? {
              ...current,
              applications: current.applications.map((item) =>
                item.school.slug === slug ? optimistic(item) : item,
              ),
            }
          : current,
      );
    }
    try {
      await request();
      setSaved(true);
    } catch (error) {
      console.error(error);
      setFailed(true);
    }
    try {
      await reload();
    } catch (error) {
      console.error(error);
      setFailed(true);
    } finally {
      setBusy(null);
    }
  }

  if (state.status === "loading") {
    return (
      <ul aria-label="Loading applications" className="animate-pulse space-y-4">
        {[0, 1].map((i) => (
          <li
            key={i}
            className="border-ink-100 h-64 rounded-2xl border bg-white"
          />
        ))}
      </ul>
    );
  }
  if (state.status === "error") {
    return <LoadError what="your applications" />;
  }
  if (state.applications.length === 0) {
    return (
      <div className="border-ink-200 rounded-2xl border border-dashed bg-white p-10 text-center">
        <p className="text-ink-950 text-lg font-semibold">
          No applications yet
        </p>
        <p className="text-ink-700 mx-auto mt-2 max-w-md">
          Add the schools you&apos;ll apply to: open a school and choose{" "}
          <strong>Add to Apply &amp; Track</strong>. You apply on CAAPID; here
          you track each school&apos;s steps and see what comes next.
        </p>
        <Link
          href="/schools"
          className="bg-aqua-700 hover:bg-ink-900 mt-5 inline-flex min-h-11 items-center gap-2 rounded-full px-6 text-sm font-semibold text-white"
        >
          Browse schools
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {failed && (
        <Notice tone="error">
          That change wasn&apos;t saved. Please try again.
        </Notice>
      )}
      <ApplicationTiles applications={state.applications} />
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pt-2">
        <h2
          className="font-display text-ink-950 text-2xl font-semibold tracking-tight"
          aria-live="polite"
        >
          Your applications
          <span className="sr-only">
            : {state.applications.length}{" "}
            {state.applications.length === 1 ? "school" : "schools"}
          </span>
        </h2>
        <SaveIndicator
          state={busy ? "saving" : saved && !failed ? "saved" : "idle"}
        />
      </div>
      {/* Free: why a school's ring stops short of 100% even with every step ticked. */}
      <FreeReadinessNote
        steps={state.applications[0].readiness.steps}
        scope="school"
      />
      <ul className="space-y-4">
        {state.applications.map((item) => (
          <ApplicationCard
            key={item.school.slug}
            item={item}
            busy={busy === item.school.slug}
            onToggle={(key, value) =>
              change(
                item.school.slug,
                () =>
                  api(`/api/applications/${item.school.slug}`, {
                    method: "PATCH",
                    body: { [key]: value },
                  }),
                (current) => ({
                  ...current,
                  application: { ...current.application, [key]: value },
                  readiness: {
                    ...current.readiness,
                    steps: current.readiness.steps.map((step) =>
                      step.key === key
                        ? { ...step, state: value ? "done" : "todo" }
                        : step,
                    ),
                  },
                }),
              )
            }
            onDecision={(decision) =>
              change(
                item.school.slug,
                () =>
                  api(`/api/applications/${item.school.slug}`, {
                    method: "PATCH",
                    body: { decision },
                  }),
                (current) => ({
                  ...current,
                  application: { ...current.application, decision },
                }),
              )
            }
            onRemove={() =>
              change(item.school.slug, () =>
                api(`/api/applications/${item.school.slug}`, {
                  method: "DELETE",
                }),
              )
            }
          />
        ))}
      </ul>
    </div>
  );
}

function ApplicationCard({
  item,
  busy,
  onToggle,
  onDecision,
  onRemove,
}: {
  item: Application;
  busy: boolean;
  onToggle: (key: ApplicationStepKey, value: boolean) => void;
  onDecision: (decision: Decision | null) => void;
  onRemove: () => void;
}) {
  const { school, application, readiness } = item;
  const applicationSteps = readiness.steps.filter(
    (s) => s.group === "application",
  );
  const unmet = readiness.steps.filter((s) => s.state === "not_met");
  const decisionId = `decision-${school.slug}`;

  return (
    <li
      data-testid="application-card"
      aria-busy={busy || undefined}
      className={`border-ink-100 shadow-soft rounded-2xl border bg-white transition-opacity ${busy ? "opacity-70" : ""}`}
    >
      <div className="flex flex-wrap items-center gap-4 p-4 sm:px-6 sm:py-4">
        <SchoolBadge
          slug={school.slug}
          university={school.university || school.name}
          abbreviations={school.abbreviations}
        />
        <div className="min-w-0 flex-1">
          <h3 className="text-ink-950 text-lg leading-snug font-semibold tracking-tight">
            <Link
              href={`/schools/${school.slug}#readiness`}
              className="hover:text-aqua-700"
            >
              {school.name}
            </Link>
          </h3>
          <p className="text-ink-600 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
            {school.city}, {school.state}
            <StatusPill steps={application} />
          </p>
          <p className="text-ink-700 mt-2 text-sm">
            {readiness.nextStep ? (
              <>
                Next step:{" "}
                <span className="text-ink-950 font-semibold">
                  {readiness.nextStep}
                </span>
              </>
            ) : (
              <span className="text-aqua-700 font-semibold">
                Every step is done
              </span>
            )}
          </p>
        </div>
        <ReadinessRing percent={readiness.percent} size={84} />
      </div>

      {application.decision === "accepted" && (
        <p className="bg-aqua-50 text-aqua-700 mx-5 mb-4 flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold sm:mx-6">
          <PartyPopper aria-hidden="true" className="size-4" />
          Congratulations, you were accepted!
        </p>
      )}
      {unmet.length > 0 && (
        <p className="bg-coral-100/60 text-coral-700 mx-5 mb-4 flex gap-2 rounded-xl px-4 py-2.5 text-sm sm:mx-6">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>
            {unmet.map((s) => s.note).join(" ")}{" "}
            <Link
              href="/preparation"
              className="font-semibold underline underline-offset-2"
            >
              Update My Requirements
            </Link>
          </span>
        </p>
      )}

      <fieldset
        className="border-ink-100 border-t px-5 py-3 sm:px-6"
        disabled={busy}
      >
        <legend className="sr-only">Application steps for {school.name}</legend>
        <ul className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
          {applicationSteps.map((step) => (
            <li key={step.key}>
              <label className="hover:bg-enamel -mx-2 flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-[15px]">
                <input
                  type="checkbox"
                  checked={step.state === "done"}
                  onChange={(e) =>
                    onToggle(step.key as ApplicationStepKey, e.target.checked)
                  }
                  className="accent-aqua-700 size-[18px] shrink-0"
                />
                <span
                  className={
                    step.state === "done" ? "text-ink-600" : "text-ink-900"
                  }
                >
                  {step.label}
                </span>
                <span className="text-ink-600 ml-auto text-xs tabular-nums">
                  {stepShare(step, readiness.steps)}%
                </span>
              </label>
            </li>
          ))}
        </ul>
        <label className="border-ink-100 text-ink-700 mt-2 flex cursor-pointer items-center gap-3 border-t pt-3 text-sm">
          <input
            type="checkbox"
            checked={application.noBenchTest}
            onChange={(e) => onToggle("noBenchTest", e.target.checked)}
            className="accent-aqua-700 size-[18px] shrink-0"
          />
          <span>
            This school doesn&apos;t have a bench test
            <span className="text-ink-600">
              {" "}
              (its bench test steps are left out)
            </span>
          </span>
        </label>
        {application.invited &&
          !application.interviewAttended &&
          application.decision === null && (
            <p className="bg-aqua-50 text-ink-800 mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl px-4 py-2.5 text-sm">
              <span>Invited? Get ready for the interview and bench test.</span>
              <Link
                href={`/schools/${school.slug}#assessments`}
                className="text-aqua-700 hover:text-ink-900 font-semibold underline underline-offset-2"
              >
                What this school uses
              </Link>
              <span aria-hidden="true" className="text-ink-300">
                ·
              </span>
              <Link
                href="/interview-prep"
                className="text-aqua-700 hover:text-ink-900 font-semibold underline underline-offset-2"
              >
                Interview Prep
              </Link>
            </p>
          )}
      </fieldset>

      <div className="border-ink-100 flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3 sm:px-6">
        <div className="flex items-center gap-2">
          <label
            htmlFor={decisionId}
            className="text-ink-700 text-sm font-semibold"
          >
            Decision
          </label>
          <select
            id={decisionId}
            value={application.decision ?? ""}
            disabled={busy}
            onChange={(e) =>
              onDecision((e.target.value || null) as Decision | null)
            }
            className="border-ink-200 text-ink-900 focus:border-aqua-600 min-h-9 rounded-lg border bg-white px-2.5 text-sm"
          >
            <option value="">Waiting</option>
            {Object.entries(DECISION_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={onRemove}
          disabled={busy}
          aria-label={`Remove ${school.name} from Apply & Track`}
          className="text-ink-600 hover:text-coral-700 inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold disabled:opacity-50"
        >
          <Trash2 aria-hidden="true" className="size-4" />
          Remove
        </button>
      </div>
    </li>
  );
}

/** Totals across the user's applications, from the steps they have ticked. */
function ApplicationTiles({ applications }: { applications: Application[] }) {
  const steps = applications.map((item) => item.application);
  const applied = steps.filter((a) => a.submitted).length;
  const invited = steps.filter((a) => a.invited).length;
  const waiting = steps.filter(
    (a) => a.submitted && a.decision === null,
  ).length;
  return (
    <StatTiles
      label="Your applications at a glance"
      items={[
        {
          icon: ClipboardList,
          value: applications.length,
          label: applications.length === 1 ? "School" : "Schools",
        },
        {
          icon: CircleCheck,
          value: applied,
          label: "Applied on CAAPID",
          tone: "green",
        },
        {
          icon: CalendarCheck,
          value: invited,
          label: invited === 1 ? "Interview invite" : "Interview invites",
          tone: "blue",
        },
        {
          icon: Hourglass,
          value: waiting,
          label: "Awaiting a decision",
          tone: "amber",
        },
      ]}
    />
  );
}

/** Where this application stands, from the furthest step ticked. */
function applicationStatus(a: Application["application"]): {
  label: string;
  tone: string;
  Icon: typeof CircleCheck;
} {
  if (a.decision === "accepted")
    return {
      label: "Accepted",
      tone: "bg-emerald-50 text-emerald-700",
      Icon: PartyPopper,
    };
  if (a.decision === "waitlisted")
    return {
      label: "Waitlisted",
      tone: "bg-amber-50 text-amber-700",
      Icon: Hourglass,
    };
  if (a.decision === "rejected")
    return {
      label: "Not accepted",
      tone: "bg-ink-100 text-ink-700",
      Icon: CircleAlert,
    };
  if (a.interviewAttended)
    return {
      label: "Interview done",
      tone: "bg-sky-50 text-sky-700",
      Icon: CalendarCheck,
    };
  if (a.invited)
    return {
      label: "Interview invited",
      tone: "bg-sky-50 text-sky-700",
      Icon: CalendarCheck,
    };
  if (a.submitted)
    return {
      label: "Applied",
      tone: "bg-aqua-50 text-aqua-700",
      Icon: CircleCheck,
    };
  return {
    label: "Not applied yet",
    tone: "bg-amber-50 text-amber-700",
    Icon: Hourglass,
  };
}

export function StatusPill({ steps }: { steps: Application["application"] }) {
  const { label, tone, Icon } = applicationStatus(steps);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${tone}`}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      <span className="sr-only">Status: </span>
      {label}
    </span>
  );
}
