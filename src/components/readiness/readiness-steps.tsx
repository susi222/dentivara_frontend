import {
  CircleAlert,
  CircleCheck,
  CircleDashed,
  Circle,
  type LucideIcon,
} from "lucide-react";
import type { ReadinessStep, StepState } from "@/lib/profile/types";
import { earnedShare, stepShare } from "@/lib/profile/step-share";

const STATES: Record<
  StepState,
  { icon: LucideIcon; className: string; label: string }
> = {
  done: { icon: CircleCheck, className: "text-aqua-600", label: "Done" },
  in_progress: {
    icon: CircleDashed,
    className: "text-amber-600",
    label: "In progress",
  },
  todo: { icon: Circle, className: "text-ink-300", label: "To do" },
  not_met: {
    icon: CircleAlert,
    className: "text-coral-700",
    label: "Does not meet this school's requirement",
  },
};

const GROUPS = [
  { key: "preparation", title: "My Requirements" },
  { key: "application", title: "Apply & Track" },
] as const;

/**
 * The readiness checklist: each step with its state, its share of the total and a short note
 * (e.g. "Your iBT 92 meets this school's 90 minimum."). Grouped into preparation and
 * application when both are present.
 */
export function ReadinessSteps({ steps }: { steps: ReadinessStep[] }) {
  const grouped = GROUPS.map((g) => ({
    ...g,
    steps: steps.filter((s) => s.group === g.key),
  })).filter((g) => g.steps.length > 0);
  const showTitles = grouped.length > 1;

  return (
    <div className="space-y-5">
      {grouped.map((group) => (
        <div key={group.key}>
          {showTitles && (
            <p className="text-ink-600 mb-2 text-[11px] font-bold tracking-[0.14em] uppercase">
              {group.title}
            </p>
          )}
          <ul className="space-y-1">
            {group.steps.map((step) => {
              const state = STATES[step.state];
              const Icon = state.icon;
              return (
                <li
                  key={step.key}
                  className={`flex gap-3 rounded-xl px-3 py-2.5 ${
                    step.state === "not_met" ? "bg-coral-100/60" : ""
                  }`}
                >
                  <Icon
                    aria-hidden="true"
                    className={`mt-0.5 size-5 shrink-0 ${state.className}`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-baseline justify-between gap-3">
                      <span
                        className={`text-[15px] font-semibold ${
                          step.state === "done"
                            ? "text-ink-700"
                            : "text-ink-950"
                        }`}
                      >
                        {step.label}
                        <span className="sr-only">: {state.label}</span>
                      </span>
                      {/* What the step adds to the total: "15%" once done, "8 of 15%" when part done. */}
                      <span
                        className={`shrink-0 text-xs tabular-nums ${
                          step.state === "done"
                            ? "text-aqua-700 font-semibold"
                            : "text-ink-600"
                        }`}
                        title={`This step is worth ${stepShare(step, steps)}% of the total`}
                      >
                        {step.state === "done"
                          ? `${stepShare(step, steps)}%`
                          : `${earnedShare(step, steps)} of ${stepShare(step, steps)}%`}
                      </span>
                    </p>
                    {step.note && (
                      <p
                        className={`mt-0.5 text-[13px] leading-snug ${
                          step.state === "not_met"
                            ? "text-coral-700"
                            : "text-ink-600"
                        }`}
                      >
                        {step.note}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
