"use client";

import { BrandSpinner } from "@/components/ui/page-spinner";
import { Lock } from "lucide-react";
import { LockedTag, UpgradeLink } from "@/components/plans/locked";
import { useFreeLimits } from "@/components/plans/use-plan";
import { LoadError } from "@/components/status/load-error";
import { SaveIndicator } from "@/components/status/save-indicator";
import { ReadinessRing } from "@/components/readiness/readiness-ring";
import type { ReactNode } from "react";
import {
  BENCH_COURSE_STATUSES,
  BENCH_ITEMS,
  OTHER_TESTS,
  QUESTION_TYPE_ITEMS,
  type BenchCourseStatus,
} from "@/content/interview-prep-checklist";
import { GUIDE_ICONS } from "./prep-pages";
import {
  useInterviewReadiness,
  type PrepItemId,
} from "./use-interview-readiness";

/**
 * The Interview prep page: interview readiness and bench test readiness as simple checklists
 * (like an application's steps), and a few facts about Kira, Casper and written tests. The full
 * guides and the practice tool are kept for a later paid plan.
 */
/** How many items of each list the Free plan can tick (the rest are in the paid plans). */
const FREE_ITEMS = 2;

export function InterviewChecklist() {
  const { readiness, loadFailed, saveFailed, saveState, setReady, setCourse } =
    useInterviewReadiness();
  const limited = useFreeLimits();
  const open = limited ? FREE_ITEMS : Infinity;
  const course = readiness?.bench.course ?? "not_done";
  return (
    <div className="space-y-5">
      {loadFailed && <LoadError what="your interview checklist" />}
      {saveFailed ? (
        <p role="alert" className="text-coral-700 text-sm font-semibold">
          That change wasn&apos;t saved. Please try again.
        </p>
      ) : (
        <SaveIndicator state={saveState} className="sm:text-right" />
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        <Checklist
          id="interview-readiness"
          title="Interview Prep"
          legend="Question types"
          summary={(done, total) => `${done} of ${total} question types ready`}
          note="Tick each type of question once you're ready to answer it."
          items={QUESTION_TYPE_ITEMS}
          open={open}
          state={readiness}
          onReady={setReady}
        />
        <Checklist
          id="bench-readiness"
          title="Bench Test Prep"
          legend="Bench test tasks"
          summary={(done, total) =>
            `Course ${COURSE_WORDS[course]} · ${done} of ${total} tasks practised`
          }
          note="Tick each task once you can do it on a typodont within the time. Not every school has a bench test."
          items={BENCH_ITEMS}
          open={open}
          state={readiness?.bench ?? null}
          onReady={setReady}
          lead={
            <BenchCourse value={course} onChange={setCourse} locked={limited} />
          }
        />
      </div>
      <OtherTests />
    </div>
  );
}

function Checklist({
  id,
  title,
  legend,
  summary,
  note,
  items,
  open,
  state,
  onReady,
  lead,
}: {
  id: string;
  title: string;
  legend: string;
  summary: (done: number, total: number) => string;
  note: string;
  items: readonly { id: PrepItemId; name: string }[];
  /** How many items can be ticked; the rest show locked (Free plan). */
  open: number;
  /** Null while loading: the ticks are disabled. */
  state: { percent: number; ready: readonly string[]; total: number } | null;
  onReady: (id: PrepItemId, ready: boolean) => void;
  /** Shown above the tick boxes (the bench test prep course). */
  lead?: ReactNode;
}) {
  return (
    <section
      aria-labelledby={`${id}-title`}
      className="border-ink-100 shadow-soft flex flex-col overflow-hidden rounded-2xl border bg-white"
    >
      <div className="flex items-center gap-4 px-5 py-4 sm:px-6">
        {state ? (
          <ReadinessRing percent={state.percent} size={72} />
        ) : (
          <BrandSpinner size={72} />
        )}
        <div className="min-w-0">
          <h2
            id={`${id}-title`}
            className="font-display text-ink-950 text-xl font-semibold tracking-tight"
          >
            {title}
          </h2>
          <p className="text-ink-700 text-sm" aria-live="polite">
            {state ? summary(state.ready.length, state.total) : "Loading…"}
          </p>
        </div>
      </div>

      <fieldset
        className="border-ink-100 flex-1 border-t px-5 py-4 sm:px-6"
        disabled={!state}
      >
        <legend className="sr-only">{legend}</legend>
        <p className="text-ink-600 mb-2 text-sm leading-5 lg:min-h-10">
          {note}
        </p>
        {lead}
        <ul className="grid gap-y-1">
          {items.map((item, index) => {
            const ready = state?.ready.includes(item.id) ?? false;
            if (index >= open) {
              return (
                <li
                  key={item.id}
                  className="text-ink-600 -mx-2 flex items-center gap-3 px-2 py-2 text-[15px]"
                >
                  <Lock
                    aria-label="Locked"
                    className="size-[18px] shrink-0 text-amber-600"
                  />
                  <span className="blur-[2px] select-none" aria-hidden="true">
                    {item.name}
                  </span>
                  <span className="sr-only">
                    {item.name}: in the paid plans
                  </span>
                </li>
              );
            }
            return (
              <li key={item.id}>
                <label className="hover:bg-enamel -mx-2 flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-[15px]">
                  <input
                    type="checkbox"
                    checked={ready}
                    onChange={(e) => onReady(item.id, e.target.checked)}
                    className="accent-aqua-700 size-[18px] shrink-0"
                  />
                  <span className={ready ? "text-ink-600" : "text-ink-900"}>
                    {item.name}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
        {items.length > open && (
          <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-amber-50 px-3 py-2.5">
            <p className="text-ink-900 flex-1 text-sm">
              {/* "all 6" kept together, so "6." never sits alone on a line. */}
              The free plan has {open} samples. Upgrade to track all&nbsp;
              {items.length}.
            </p>
            <UpgradeLink />
          </div>
        )}
      </fieldset>
    </section>
  );
}

const COURSE_WORDS: Record<BenchCourseStatus, string> = {
  not_done: "not done",
  in_progress: "in progress",
  done: "done",
};

/** The selected status's colours: grey not done, amber in progress, green done. */
const COURSE_TONES: Record<BenchCourseStatus, string> = {
  not_done: "has-checked:bg-ink-700 has-checked:text-white",
  in_progress: "has-checked:bg-amber-600 has-checked:text-white",
  done: "has-checked:bg-emerald-700 has-checked:text-white",
};

/**
 * The required bench test prep course: Not done / In progress / Done, as three radio buttons
 * styled as one switch. It counts double in the bench test score.
 */
function BenchCourse({
  value,
  onChange,
  locked,
}: {
  value: BenchCourseStatus;
  onChange: (status: BenchCourseStatus) => void;
  /** Free plan: shown, but only paid plans can set it. */
  locked: boolean;
}) {
  if (locked) {
    return (
      <div className="border-ink-100 bg-enamel mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-xl border px-3 py-2">
        <span className="text-ink-950 text-sm font-semibold">
          Prep course{" "}
          <span className="text-ink-600 font-normal">(required)</span>
        </span>
        <LockedTag />
      </div>
    );
  }
  return (
    <fieldset className="border-ink-100 bg-enamel mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-xl border px-3 py-2">
      <legend className="sr-only">Bench test prep course (required)</legend>
      <span aria-hidden="true" className="text-ink-950 text-sm font-semibold">
        Prep course <span className="text-ink-600 font-normal">(required)</span>
      </span>
      <div className="ring-ink-100 grid grid-cols-3 gap-0.5 rounded-full bg-white p-0.5 ring-1 max-sm:w-full">
        {BENCH_COURSE_STATUSES.map((status) => (
          <label
            key={status.id}
            className={`text-ink-700 hover:text-ink-950 has-focus-visible:ring-aqua-500 flex min-h-8 cursor-pointer items-center justify-center rounded-full px-2 text-center text-xs whitespace-nowrap sm:px-3 font-semibold transition-colors has-focus-visible:ring-2 ${COURSE_TONES[status.id]}`}
          >
            <input
              type="radio"
              name="bench-course"
              value={status.id}
              checked={value === status.id}
              onChange={() => onChange(status.id)}
              className="sr-only"
            />
            {status.name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Two lines each on Kira, Casper and written tests, for applicants whose schools use them. */
function OtherTests() {
  return (
    <section aria-labelledby="other-tests-title">
      <h2
        id="other-tests-title"
        className="font-display text-ink-950 text-xl font-semibold tracking-tight"
      >
        Other tests some schools use
      </h2>
      <p className="text-ink-700 mt-1 text-sm">
        Each school&apos;s page shows which of these it uses, under Interview
        and assessments.
      </p>
      <ul className="mt-4 grid gap-5 md:grid-cols-3">
        {OTHER_TESTS.map((test) => {
          const Icon = GUIDE_ICONS[test.id];
          return (
            <li
              key={test.id}
              className="border-ink-100 shadow-soft flex flex-col rounded-2xl border bg-white p-5 sm:p-6"
            >
              <h3 className="text-ink-950 flex items-center gap-3 text-base font-semibold">
                <span className="bg-aqua-50 text-aqua-700 grid size-9 shrink-0 place-items-center rounded-xl">
                  <Icon aria-hidden="true" className="size-4" />
                </span>
                {test.name}
              </h3>
              <p className="text-ink-700 mt-3 text-sm leading-relaxed">
                {test.about}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
