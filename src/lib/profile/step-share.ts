import type { ReadinessStep } from "./types";

/**
 * A step's real share of the readiness score, in whole percent: its weight out of all the
 * steps' weights. Overall readiness and most schools add up to 100, so this is the weight
 * itself; a school without a bench test has fewer steps, and each counts for a bit more.
 */
export function stepShare(
  step: Pick<ReadinessStep, "weight">,
  steps: readonly Pick<ReadinessStep, "weight">[],
): number {
  const total = steps.reduce((sum, s) => sum + s.weight, 0);
  return total > 0 ? Math.round((step.weight / total) * 100) : 0;
}

/** What a step has added to the score so far, in whole percent of the total. */
export function earnedShare(
  step: Pick<ReadinessStep, "earned">,
  steps: readonly Pick<ReadinessStep, "weight">[],
): number {
  const total = steps.reduce((sum, s) => sum + s.weight, 0);
  return total > 0 ? Math.round((step.earned / total) * 100) : 0;
}
