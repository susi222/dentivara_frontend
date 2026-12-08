import type { ReadinessStep, StepState } from "@/lib/profile/types";

const SEGMENT: Record<StepState, string> = {
  done: "bg-aqua-600",
  in_progress: "bg-amber-400",
  not_met: "bg-coral-500",
  todo: "bg-ink-100",
};

const LEGEND: { state: StepState; label: string }[] = [
  { state: "done", label: "Done" },
  { state: "in_progress", label: "In progress" },
  { state: "not_met", label: "Needs attention" },
  { state: "todo", label: "To do" },
];

/**
 * The admission journey as one bar: a segment per step, as wide as the share of the total it
 * is worth, coloured by its state; the next step is ringed ("you are here"). Preparation and
 * application are labelled underneath. Read out as one summary sentence by screen readers.
 */
export function ReadinessJourney({ steps }: { steps: ReadinessStep[] }) {
  const total = steps.reduce((sum, s) => sum + s.weight, 0);
  const next = steps.find((s) => s.state !== "done");
  const done = steps.filter((s) => s.state === "done").length;
  const attention = steps.filter((s) => s.state === "not_met").length;
  const prepShare =
    (steps
      .filter((s) => s.group === "preparation")
      .reduce((sum, s) => sum + s.weight, 0) /
      total) *
    100;
  const hasApplication = steps.some((s) => s.group === "application");
  const summary = [
    `${done} of ${steps.length} steps done.`,
    next ? `Next: ${next.label}.` : "Every step is done.",
    attention
      ? `${attention} ${attention === 1 ? "needs" : "need"} attention.`
      : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div>
      <div role="img" aria-label={summary} className="flex h-3 gap-0.5">
        {steps.map((step) => (
          <span
            key={step.key}
            title={`${step.label}: ${LEGEND.find((l) => l.state === step.state)?.label}`}
            className={`h-full rounded-full ${SEGMENT[step.state]} ${
              step === next ? "ring-aqua-700 ring-2 ring-offset-2" : ""
            }`}
            style={{ width: `${(step.weight / total) * 100}%` }}
          />
        ))}
      </div>
      {hasApplication && (
        <div
          aria-hidden="true"
          className="text-ink-600 mt-2 flex text-[11px] font-semibold tracking-[0.1em] uppercase"
        >
          <span style={{ width: `${prepShare}%` }}>My Requirements</span>
          <span>Apply &amp; Track</span>
        </div>
      )}
      <ul
        aria-hidden="true"
        className="text-ink-600 mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs"
      >
        {LEGEND.map(({ state, label }) => (
          <li key={state} className="inline-flex items-center gap-1.5">
            <span className={`size-2.5 rounded-full ${SEGMENT[state]}`} />
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}
