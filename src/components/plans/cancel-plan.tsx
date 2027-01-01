"use client";

import { CircleCheck } from "lucide-react";
import { useState } from "react";
import { formatDay } from "@/components/admin/format";
import {
  CANCEL_RULES,
  FREE_LIMITS,
  formatPrice,
  PLAN_NAMES,
  type PaidPlanId,
  type PlanSummary,
} from "@/content/plans";
import { redirectToLogin } from "@/lib/auth/client";

/**
 * "Cancel plan" on My plan: shows exactly what comes back and when the plan ends, and asks
 * once more before cancelling. `url` is where it posts (the admin page cancels for a user).
 */
export function CancelPlan({
  plan,
  quote,
  onCancelled,
  url = "/api/payments/cancel",
  forUser = false,
}: {
  plan: PaidPlanId;
  quote: NonNullable<PlanSummary["cancel"]>;
  /** Gets the server's answer (the cancel result; on the admin page, the plan summary). */
  onCancelled: (data: unknown) => void;
  url?: string;
  /** Wording for an admin cancelling someone else's plan. */
  forUser?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const name = PLAN_NAMES[plan];
  const ends = quote.fullRefund
    ? "today"
    : `at the end of ${formatDay(quote.endsAt)}`;
  const their = forUser ? "their" : "your";

  async function confirm() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(url, {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expectedRefundCents: quote.refundCents }),
      });
      if (res.status === 401) {
        redirectToLogin();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "That didn't work. Please try again.");
        setBusy(false);
        return;
      }
      setOpen(false);
      setBusy(false);
      onCancelled(data);
    } catch {
      setError("We couldn't reach the server. Check your connection.");
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-ink-700 hover:text-ink-950 mt-4 text-sm font-semibold underline underline-offset-2"
      >
        Cancel {forUser ? "this" : "my"} plan
      </button>
    );
  }
  return (
    <div
      role="group"
      aria-labelledby="cancel-plan-title"
      className="mt-4 rounded-2xl border border-red-200 bg-red-50/50 p-4"
    >
      <p id="cancel-plan-title" className="text-ink-950 text-sm font-semibold">
        Cancel {their} {name} plan?
      </p>
      <dl className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-white p-3">
          <dt className="text-ink-600 text-xs font-medium">Refund</dt>
          <dd className="text-ink-950 mt-1 text-lg font-semibold tabular-nums">
            {formatPrice(quote.refundCents)}
          </dd>
        </div>
        <div className="rounded-xl bg-white p-3">
          <dt className="text-ink-600 text-xs font-medium">Plan ends</dt>
          <dd className="text-ink-950 mt-1 text-lg font-semibold">
            {quote.fullRefund ? "Today" : formatDay(quote.endsAt)}
          </dd>
        </div>
      </dl>
      <p className="text-ink-700 mt-3 text-sm">
        {quote.fullRefund
          ? `Cancelled within 7 days of starting, so everything paid for it is refunded (for an upgrade, the plan it replaced too) and the plan ends today.`
          : CANCEL_RULES[plan]}{" "}
        {quote.offline
          ? `This plan was set up by our team, so any refund is arranged with ${forUser ? "them" : "us"} directly.`
          : quote.refundCents > 0
            ? "Refunds reach the card in 5–10 business days."
            : ""}
      </p>
      <p className="text-ink-700 mt-1 text-sm">
        After that, {their} account moves to Free. Nothing more is charged.
      </p>
      <p className="text-ink-700 mt-1 text-sm">
        Saved schools and applications are kept, but on Free no more can be
        added past {FREE_LIMITS.saved} saved and {FREE_LIMITS.tracked} tracked,
        and only {FREE_LIMITS.schools} schools show their full details.
      </p>
      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={confirm}
          disabled={busy}
          className="inline-flex min-h-11 items-center rounded-full bg-red-700 px-4 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60"
        >
          {busy ? "Cancelling…" : `Yes, cancel (plan ends ${ends})`}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          disabled={busy}
          className="border-ink-200 text-ink-900 hover:border-ink-900 inline-flex min-h-11 items-center rounded-full border bg-white px-4 text-sm font-semibold"
        >
          Keep {their} plan
        </button>
      </div>
    </div>
  );
}

/** POST /api/payments/cancel's answer. */
export type CancelResult = {
  plan: PaidPlanId;
  refundCents: number;
  refundStatus: "pending" | "succeeded" | "failed" | null;
  endsAt: string;
  fullRefund: boolean;
};

/** The message after cancelling. */
export function CancelledBanner({ result }: { result: CancelResult }) {
  return (
    <p
      role="status"
      className="mt-4 flex gap-2 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900"
    >
      <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>
        <strong>Your plan is cancelled.</strong>{" "}
        {result.fullRefund
          ? "It ended today."
          : `It stays open to the end of ${formatDay(result.endsAt)}.`}{" "}
        {result.refundCents > 0 &&
          (result.refundStatus === "failed"
            ? `The ${formatPrice(result.refundCents)} refund didn't go through yet; our team will sort it out and email you.`
            : `${formatPrice(result.refundCents)} is on its way back to how you paid (cards: 5–10 business days).`)}
      </span>
    </p>
  );
}
