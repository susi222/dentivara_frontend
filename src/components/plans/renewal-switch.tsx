"use client";

import { RefreshCw, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { formatDay } from "@/components/admin/format";
import {
  formatPrice,
  RENEWAL_CADENCE,
  type PaidPlanId,
  type PlanSummary,
} from "@/content/plans";
import { redirectToLogin } from "@/lib/auth/client";

/**
 * Automatic renewal of the plan in use, with a button to switch it on or off. Switching it on
 * for a plan bought without renewal opens Stripe's page to save a card (no charge until the
 * plan ends); switching it off keeps the plan to its last day.
 */
export function RenewalSwitch({
  plan,
  renewal,
  expiresAt,
  onChanged,
}: {
  plan: PaidPlanId;
  renewal: NonNullable<PlanSummary["renewal"]>;
  expiresAt: string | null;
  onChanged: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const price = formatPrice(renewal.priceCents);
  const next = renewal.nextStartsOn ? formatDay(renewal.nextStartsOn) : null;
  const last = expiresAt ? formatDay(expiresAt) : null;

  async function change(renew: boolean) {
    if (
      !renew &&
      !window.confirm(
        `Turn off auto-renew? Your plan stays until the end of ${last ?? "its last day"}, then it won't renew.`,
      )
    ) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/payments/renewal", {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ renew }),
      });
      if (res.status === 401) {
        redirectToLogin();
        return;
      }
      const data: { url?: string; renews?: boolean; error?: string } = await res
        .json()
        .catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "That didn't work. Please try again.");
        setBusy(false);
        return;
      }
      if (data.url) {
        // Stripe's page to save a card; it sends the browser back here.
        window.location.assign(data.url);
        return;
      }
      setBusy(false);
      onChanged();
    } catch {
      setError("We couldn't reach the server. Check your connection.");
      setBusy(false);
    }
  }

  return (
    <div className="border-ink-100 mt-4 rounded-2xl border p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-ink-950 flex items-center gap-2 text-sm font-semibold">
            <RefreshCw aria-hidden="true" className="text-aqua-600 size-4" />
            Auto-renew is {renewal.renews ? "on" : "off"}
          </p>
          <p className="text-ink-700 mt-1 text-sm">
            {renewal.renews
              ? `Your plan renews ${RENEWAL_CADENCE[plan]}. The next ${price} payment is on ${next ?? "its renewal date"}.`
              : `Your plan ends at the end of ${last ?? "its last day"} and won't renew.`}
          </p>
          {!renewal.renews && (
            <p className="text-ink-600 mt-1 text-xs">
              Turning it on saves your card on Stripe&apos;s secure page.
              Nothing is charged until your plan ends.
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => change(!renewal.renews)}
          disabled={busy}
          className={`inline-flex min-h-11 items-center justify-center rounded-full px-4 text-sm font-semibold disabled:opacity-60 ${
            renewal.renews
              ? "border-ink-200 text-ink-900 hover:border-ink-900 border bg-white"
              : "bg-ink-900 hover:bg-ink-800 text-white"
          }`}
        >
          {busy
            ? "Please wait…"
            : renewal.renews
              ? "Turn off auto-renew"
              : "Turn on auto-renew"}
        </button>
      </div>
      {renewal.paymentFailed && (
        <p
          role="alert"
          className="mt-3 flex gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900"
        >
          <TriangleAlert
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0"
          />
          Your last renewal payment didn&apos;t go through. Stripe will try your
          card again over the next few days; your plan stays open meanwhile.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
