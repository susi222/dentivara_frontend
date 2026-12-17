"use client";

import { LoadError } from "@/components/status/load-error";
import { SaveIndicator } from "@/components/status/save-indicator";
import { ReadinessRing } from "@/components/readiness/readiness-ring";
import {
  BENCH_ITEMS,
  OTHER_TESTS,
  QUESTION_TYPES,
} from "@/content/interview-prep";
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
export function InterviewChecklist() {
  const { readiness, loadFailed, saveFailed, saveState, setReady } =
    useInterviewReadiness();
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
          items={QUESTION_TYPES}
          state={readiness}
          onReady={setReady}
        />
        <Checklist
          id="bench-readiness"
          title="Bench Test Prep"
          legend="Bench test tasks"
          summary={(done, total) => `${done} of ${total} tasks practised`}
          note="Tick each task once you can do it on a typodont within the time. Not every school has a bench test."
          items={BENCH_ITEMS}
          state={readiness?.bench ?? null}
          onReady={setReady}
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
  state,
  onReady,
}: {
  id: string;
  title: string;
  legend: string;
  summary: (done: number, total: number) => string;
  note: string;
  items: readonly { id: PrepItemId; name: string }[];
  /** Null while loading: the ticks are disabled. */
  state: { percent: number; ready: readonly string[]; total: number } | null;
  onReady: (id: PrepItemId, ready: boolean) => void;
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
          <div
            aria-hidden="true"
            className="bg-aqua-100 size-[72px] shrink-0 animate-pulse rounded-full"
          />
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
        <ul className="grid gap-y-1">
          {items.map((item) => {
            const ready = state?.ready.includes(item.id) ?? false;
            return (
              <li key={item.id}>
                <label className="hover:bg-enamel -mx-2 flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-[15px]">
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
      </fieldset>
    </section>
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
