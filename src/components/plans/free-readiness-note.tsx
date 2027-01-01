"use client";

import { Lock } from "lucide-react";
import Link from "next/link";
import type { ReadinessStep } from "@/lib/profile/types";
import { useFreeLimits } from "./use-plan";

/** Readiness steps the Free plan can't fill in (the paid sections of My Requirements). */
const PAID_STEPS = new Set(["toefl", "credential", "documents"]);
/**
 * The "Checked in your CAAPID application" step is a quarter per section (board, TOEFL,
 * credential, documents): Free can check only the board exams, so 3 quarters stay out of reach.
 */
const PAID_CAAPID_PART = 3 / 4;

/** The highest readiness the Free plan can reach with these steps, in whole percent. */
export function freeMaximum(steps: readonly ReadinessStep[]): number {
  const total = steps.reduce((sum, step) => sum + step.weight, 0);
  if (total === 0) return 100;
  const locked = steps.reduce(
    (sum, step) =>
      sum +
      (PAID_STEPS.has(step.key)
        ? step.weight
        : step.key === "caapid"
          ? step.weight * PAID_CAAPID_PART
          : 0),
    0,
  );
  // Rounded as the score itself is, so a Free user who has done everything sees this number.
  return Math.round(((total - locked) / total) * 100);
}

/**
 * Under a readiness ring, for Free users only: why the score stops short of 100%. The highest
 * score Free can reach is worked out from the steps' weights, so it stays right if they change.
 * `scope`: "school" for a school's readiness (Apply & Track).
 */
export function FreeReadinessNote({
  steps,
  scope = "overall",
  className = "",
}: {
  steps: readonly ReadinessStep[];
  scope?: "overall" | "school";
  className?: string;
}) {
  const limited = useFreeLimits();
  if (!limited || !steps.some((step) => PAID_STEPS.has(step.key))) return null;
  const maximum = freeMaximum(steps);
  // Filled in on a paid plan before moving to Free: that progress still counts, so the score
  // can be above the Free maximum. Saying "can reach N%" next to a higher score didn't match
  // (QA bug list, Dec 2026).
  const keptFromPaid = steps.some(
    (step) => PAID_STEPS.has(step.key) && step.earned > 0,
  );
  const sentence = keptFromPaid
    ? `${scope === "school" ? "This readiness" : "Your readiness"} still counts the TOEFL, credential evaluation and documents you filled in on a paid plan. On the Free plan you can clear them on My Requirements, but not update them.`
    : `On the Free plan ${scope === "school" ? "a school's readiness can reach about" : "your readiness can reach"} ${maximum}%. TOEFL, credential evaluation and documents, the other ${100 - maximum}%, are in the paid plans.`;
  return (
    <p
      className={`flex gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-left text-[13px] leading-relaxed text-amber-900 ${className}`}
    >
      <Lock aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
      <span>
        {sentence}{" "}
        <Link
          href="/plan"
          className="font-semibold underline underline-offset-2"
        >
          Upgrade
        </Link>
      </span>
    </p>
  );
}
