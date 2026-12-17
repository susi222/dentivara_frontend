"use client";

import {
  Check,
  ChevronDown,
  Play,
  RotateCcw,
  SkipForward,
  Timer,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ReadinessRing } from "@/components/readiness/readiness-ring";
import {
  QUESTION_TYPES,
  type QuestionType,
  type QuestionTypeId,
} from "@/content/interview-prep";
import { prepHref } from "./prep-pages";
import {
  SaveIndicator,
  type SaveState,
} from "@/components/status/save-indicator";
import {
  useInterviewReadiness,
  type InterviewReadiness,
} from "./use-interview-readiness";

const THINK_SECONDS = 30;
const ANSWER_SECONDS = 120;

/** The Interview questions page: the six types as a checklist, with the readiness score. */
export function InterviewQuestions() {
  const { readiness, saveFailed, saveState, setReady } =
    useInterviewReadiness();
  return (
    <QuestionTypes
      readiness={readiness}
      saveFailed={saveFailed}
      saveState={saveState}
      onReady={setReady}
    />
  );
}

/** The Practice page: the timed practice tool, starting with the type in the link (if any). */
export function PracticeSession({
  initialType,
}: {
  initialType: QuestionTypeId | "all";
}) {
  const { readiness, saveFailed, setReady } = useInterviewReadiness();
  const [type, setType] = useState(initialType);
  return (
    <div>
      {saveFailed && (
        <p role="alert" className="text-coral-700 mb-3 text-sm font-semibold">
          That change wasn&apos;t saved. Please try again.
        </p>
      )}
      <PracticeTool
        type={type}
        onTypeChange={setType}
        ready={readiness?.ready ?? null}
        onMarkReady={(id) => setReady(id, true)}
      />
    </div>
  );
}

/**
 * The six question types as a checklist: tick a type when ready. Each row shows an example and
 * the method; "How to answer" opens the steps, practice questions and a link to practise it.
 */
function QuestionTypes({
  readiness,
  saveFailed,
  saveState,
  onReady,
}: {
  /** Null while loading: the ticks are disabled. */
  readiness: InterviewReadiness | null;
  saveFailed: boolean;
  saveState: SaveState;
  onReady: (id: QuestionTypeId, ready: boolean) => void;
}) {
  const [open, setOpen] = useState<QuestionTypeId | null>(null);
  const isReady = (id: QuestionTypeId) =>
    readiness?.ready.includes(id) ?? false;

  return (
    <div>
      <section
        aria-labelledby="interview-readiness-title"
        className="border-aqua-300/70 bg-aqua-50/60 flex items-center gap-4 rounded-2xl border px-4 py-3"
      >
        {readiness ? (
          <ReadinessRing percent={readiness.percent} size={72} />
        ) : (
          <div
            aria-hidden="true"
            className="bg-aqua-100 size-[72px] animate-pulse rounded-full"
          />
        )}
        <div className="min-w-0">
          <h2
            id="interview-readiness-title"
            className="text-ink-950 text-lg font-bold tracking-tight"
          >
            Interview Prep
          </h2>
          <p className="text-ink-700 text-sm" aria-live="polite">
            {!readiness
              ? "Loading…"
              : readiness.ready.length === readiness.total
                ? "All 6 types ready. Good luck!"
                : `${readiness.ready.length} of ${readiness.total} ready. Tick each type when you can answer it.`}
          </p>
        </div>
      </section>
      {saveFailed ? (
        <p role="alert" className="text-coral-700 mt-3 text-sm font-semibold">
          That change wasn&apos;t saved. Please try again.
        </p>
      ) : (
        <SaveIndicator state={saveState} className="mt-3" />
      )}

      <ul aria-label="Question types" className="mt-4 space-y-2">
        {QUESTION_TYPES.map((t) => {
          const expanded = open === t.id;
          const ready = isReady(t.id);
          return (
            <li
              key={t.id}
              className={`rounded-xl border transition-colors ${
                ready
                  ? "border-aqua-300 bg-aqua-50/60"
                  : "border-ink-100 bg-white"
              }`}
            >
              <div className="flex items-start gap-3 p-3 sm:p-4">
                <input
                  id={`ready-${t.id}`}
                  type="checkbox"
                  checked={ready}
                  disabled={!readiness}
                  onChange={(e) => onReady(t.id, e.target.checked)}
                  className="accent-aqua-700 mt-0.5 size-5 shrink-0 cursor-pointer disabled:cursor-wait"
                />
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor={`ready-${t.id}`}
                    className="text-ink-950 cursor-pointer text-[15px] font-semibold"
                  >
                    {t.name}
                  </label>
                  <p className="text-ink-600 text-sm">e.g. {t.questions[0]}</p>
                  <p className="text-ink-700 mt-0.5 text-sm">
                    Answer with:{" "}
                    <span className="font-semibold">{t.method.name}</span>
                  </p>
                </div>
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={`how-${t.id}`}
                  onClick={() => setOpen(expanded ? null : t.id)}
                  className="text-aqua-700 hover:bg-aqua-50 inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full px-2.5 text-sm font-semibold"
                >
                  <span className="hidden sm:inline">How to answer</span>
                  <span className="sm:hidden">How</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`size-4 transition-transform ${expanded ? "rotate-180" : ""}`}
                  />
                </button>
              </div>
              {expanded && (
                <div
                  id={`how-${t.id}`}
                  className="border-ink-100 space-y-4 border-t px-3 pt-3 pb-4 sm:px-4 sm:pl-12"
                >
                  <ol className="space-y-2">
                    {t.method.steps.map((step, i) => (
                      <li key={step.label} className="flex gap-3">
                        <span className="bg-aqua-100 text-aqua-700 grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold">
                          {i + 1}
                        </span>
                        <span className="text-ink-800 min-w-0 text-[15px] leading-snug">
                          <span className="text-ink-950 font-semibold">
                            {step.label}:
                          </span>{" "}
                          {step.detail}
                        </span>
                      </li>
                    ))}
                  </ol>
                  <div>
                    <p className="text-ink-950 text-sm font-semibold">
                      Practice questions
                    </p>
                    <ul className="text-ink-800 mt-1 list-disc space-y-1 pl-5 text-[15px]">
                      {t.questions.map((q) => (
                        <li key={q}>{q}</li>
                      ))}
                    </ul>
                  </div>
                  <Link
                    href={`${prepHref("practice")}?type=${t.id}`}
                    className="bg-aqua-700 hover:bg-aqua-600 inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold text-white"
                  >
                    <Play aria-hidden="true" className="size-4" />
                    Practise this type
                  </Link>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

type Phase =
  | { name: "ready" }
  | { name: "thinking"; endsAt: number }
  | { name: "answering"; endsAt: number }
  | { name: "review" };

type Current = { type: QuestionType; question: string };

function pickQuestion(
  filter: QuestionTypeId | "all",
  previous?: string,
): Current {
  const pool = QUESTION_TYPES.filter(
    (t) => filter === "all" || t.id === filter,
  ).flatMap((type) => type.questions.map((question) => ({ type, question })));
  const choices = pool.filter((c) => c.question !== previous);
  const list = choices.length > 0 ? choices : pool;
  return list[Math.floor(Math.random() * list.length)];
}

function clock(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/**
 * Practise like the real thing: a random question, 30 seconds to think (optional), 2 minutes to
 * answer out loud, then a self-check against the method for that question's type. Nothing is
 * recorded or saved.
 */
function PracticeTool({
  type,
  onTypeChange,
  ready,
  onMarkReady,
}: {
  type: QuestionTypeId | "all";
  onTypeChange: (type: QuestionTypeId | "all") => void;
  /** Types marked as ready; null while loading. */
  ready: QuestionTypeId[] | null;
  onMarkReady: (id: QuestionTypeId) => void;
}) {
  const [phase, setPhase] = useState<Phase>({ name: "ready" });
  const [current, setCurrent] = useState<Current | null>(null);
  const [withThinking, setWithThinking] = useState(true);
  const [covered, setCovered] = useState<string[]>([]);
  const [now, setNow] = useState(0);

  // The countdown: ticks while a timed phase runs, then moves to the next phase.
  useEffect(() => {
    if (phase.name !== "thinking" && phase.name !== "answering") return;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      if (t < phase.endsAt) return;
      setPhase(
        phase.name === "thinking"
          ? { name: "answering", endsAt: t + ANSWER_SECONDS * 1000 }
          : { name: "review" },
      );
    };
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [phase]);

  function start(next = pickQuestion(type, current?.question)) {
    setCurrent(next);
    setCovered([]);
    const t = Date.now();
    setNow(t);
    setPhase(
      withThinking
        ? { name: "thinking", endsAt: t + THINK_SECONDS * 1000 }
        : { name: "answering", endsAt: t + ANSWER_SECONDS * 1000 },
    );
  }

  function changeType(next: QuestionTypeId | "all") {
    onTypeChange(next);
    setPhase({ name: "ready" });
    setCurrent(null);
  }

  const total = phase.name === "thinking" ? THINK_SECONDS : ANSWER_SECONDS;
  // Clamped: right after a phase starts, `now` is from the tick before.
  const remaining =
    phase.name === "thinking" || phase.name === "answering"
      ? Math.min(total, Math.max(0, Math.ceil((phase.endsAt - now) / 1000)))
      : 0;
  const announcement =
    phase.name === "thinking"
      ? "Thinking time started: 30 seconds."
      : phase.name === "answering"
        ? "Answer now: 2 minutes."
        : phase.name === "review"
          ? "Time's up. Check your answer."
          : "";

  return (
    <section
      aria-labelledby="practice-heading"
      className="border-aqua-300/70 from-aqua-50 rounded-2xl border bg-gradient-to-br to-white p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3
            id="practice-heading"
            className="text-ink-950 flex items-center gap-2 text-lg font-bold tracking-tight"
          >
            <Timer aria-hidden="true" className="text-aqua-700 size-5" />
            Practise against the clock
          </h3>
          <p className="text-ink-600 mt-1 max-w-xl text-sm leading-relaxed">
            Get a random question and answer it out loud, like in the real
            interview. Nothing is recorded.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-ink-700 flex items-center gap-2 text-sm font-semibold">
            Type
            <select
              value={type}
              onChange={(e) =>
                changeType(e.target.value as QuestionTypeId | "all")
              }
              className="border-ink-200 text-ink-900 focus:border-aqua-600 min-h-9 rounded-lg border bg-white px-2.5 text-sm font-normal"
            >
              <option value="all">All types</option>
              {QUESTION_TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-ink-700 flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={withThinking}
              onChange={(e) => setWithThinking(e.target.checked)}
              disabled={phase.name === "thinking" || phase.name === "answering"}
              className="accent-aqua-700 size-4"
            />
            30 s thinking time
          </label>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

      <div className="border-ink-100 mt-4 rounded-xl border bg-white p-4 sm:p-5">
        {phase.name === "ready" || !current ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-ink-700 text-[15px]">
              {withThinking
                ? "You get 30 seconds to think, then 2 minutes to answer."
                : "You get 2 minutes to answer."}
            </p>
            <button
              type="button"
              onClick={() => start()}
              className="bg-aqua-700 hover:bg-aqua-600 inline-flex min-h-10 items-center gap-2 rounded-full px-5 text-sm font-semibold text-white"
            >
              <Play aria-hidden="true" className="size-4" />
              Start
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <p className="text-aqua-700 text-xs font-bold tracking-[0.12em] uppercase">
                {current.type.name}
              </p>
              <p
                data-testid="practice-question"
                className="font-display text-ink-950 mt-1 text-xl leading-snug sm:text-2xl"
              >
                {current.question}
              </p>
            </div>

            {(phase.name === "thinking" || phase.name === "answering") && (
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-ink-800 text-sm font-semibold">
                    {phase.name === "thinking"
                      ? `Think: plan with ${current.type.method.name}`
                      : "Answer out loud now"}
                  </p>
                  <p
                    className="text-ink-950 text-2xl font-semibold tabular-nums"
                    aria-label={`${remaining} seconds left`}
                  >
                    {clock(remaining)}
                  </p>
                </div>
                <div
                  aria-hidden="true"
                  className="bg-aqua-100 mt-2 h-2 overflow-hidden rounded-full"
                >
                  <div
                    className={`h-full rounded-full transition-[width] duration-300 ${
                      phase.name === "thinking" ? "bg-amber-500" : "bg-aqua-600"
                    }`}
                    style={{ width: `${(remaining / total) * 100}%` }}
                  />
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {phase.name === "thinking" ? (
                    <button
                      type="button"
                      onClick={() =>
                        setPhase({
                          name: "answering",
                          endsAt: Date.now() + ANSWER_SECONDS * 1000,
                        })
                      }
                      className="border-ink-200 text-ink-800 hover:border-aqua-600 inline-flex min-h-9 items-center gap-1.5 rounded-full border bg-white px-4 text-sm font-semibold"
                    >
                      Start answering
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPhase({ name: "review" })}
                      className="bg-aqua-700 hover:bg-aqua-600 inline-flex min-h-9 items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-white"
                    >
                      <Check aria-hidden="true" className="size-4" />
                      I&apos;m done
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => start()}
                    className="text-ink-600 hover:text-ink-900 inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold"
                  >
                    <SkipForward aria-hidden="true" className="size-4" />
                    Skip
                  </button>
                </div>
              </div>
            )}

            {phase.name === "review" && (
              <fieldset>
                <legend className="text-ink-950 text-[15px] font-bold">
                  Check your answer: did it cover…
                </legend>
                <ul className="mt-2 space-y-1">
                  {current.type.method.steps.map((step) => (
                    <li key={step.label}>
                      <label className="hover:bg-enamel -mx-2 flex cursor-pointer gap-3 rounded-lg px-2 py-1.5">
                        <input
                          type="checkbox"
                          checked={covered.includes(step.label)}
                          onChange={(e) =>
                            setCovered((c) =>
                              e.target.checked
                                ? [...c, step.label]
                                : c.filter((l) => l !== step.label),
                            )
                          }
                          className="accent-aqua-700 mt-0.5 size-[18px] shrink-0"
                        />
                        <span className="text-ink-800 text-[15px] leading-snug">
                          <span className="text-ink-950 font-semibold">
                            {step.label}:
                          </span>{" "}
                          {step.detail}
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
                <p className="text-ink-700 mt-3 text-sm" aria-live="polite">
                  {covered.length === current.type.method.steps.length
                    ? "Every part covered. Well done!"
                    : `${covered.length} of ${current.type.method.steps.length} covered. Try again to cover the rest.`}
                </p>
                {/* A fully covered answer is a good moment to mark the type as ready. */}
                {ready &&
                  covered.length === current.type.method.steps.length &&
                  (ready.includes(current.type.id) ? (
                    <p className="text-aqua-700 mt-2 flex items-center gap-1.5 text-sm font-semibold">
                      <Check aria-hidden="true" className="size-4" />
                      {current.type.name} is marked as ready.
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onMarkReady(current.type.id)}
                      className="border-aqua-600 text-aqua-700 hover:bg-aqua-50 mt-2 inline-flex min-h-10 items-center gap-2 rounded-full border bg-white px-4 text-sm font-semibold"
                    >
                      <Check aria-hidden="true" className="size-4" />
                      Mark &ldquo;{current.type.name}&rdquo; as ready
                    </button>
                  ))}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => start()}
                    className="bg-aqua-700 hover:bg-aqua-600 inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold text-white"
                  >
                    <SkipForward aria-hidden="true" className="size-4" />
                    Next question
                  </button>
                  <button
                    type="button"
                    onClick={() => start(current)}
                    className="border-ink-200 text-ink-800 hover:border-aqua-600 inline-flex min-h-10 items-center gap-2 rounded-full border bg-white px-4 text-sm font-semibold"
                  >
                    <RotateCcw aria-hidden="true" className="size-4" />
                    Try this one again
                  </button>
                </div>
              </fieldset>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
