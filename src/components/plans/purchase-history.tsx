"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { formatDate, formatDay } from "@/components/admin/format";
import { formatPrice, type Purchase } from "@/content/plans";

const STATUS: Record<Purchase["status"], { label: string; tone: string }> = {
  active: { label: "Active", tone: "bg-emerald-100 text-emerald-800" },
  expired: { label: "Expired", tone: "bg-ink-100 text-ink-700" },
  ended: { label: "Ended early", tone: "bg-ink-100 text-ink-700" },
  // The payment was disputed with the bank (a chargeback): paused until the bank decides.
  disputed: {
    label: "Paused: payment disputed",
    tone: "bg-amber-100 text-amber-800",
  },
  bought: { label: "Bought", tone: "bg-aqua-100 text-aqua-800" },
};

/** How far a refund has got. Card refunds usually arrive in 5–10 business days. */
const REFUND = {
  pending: { label: "on its way", tone: "text-ink-700" },
  succeeded: { label: "sent back to how you paid", tone: "text-emerald-800" },
  failed: {
    label: "couldn't be sent; we'll contact you",
    tone: "text-red-700",
  },
} as const;

/** Purchases shown before "Show all" (QA bug 10: the list made the page long). */
export const SHOWN_AT_FIRST = 3;

/**
 * Everything bought, newest first (the latest 3, then "Show all"): what, the price, the date bought and, for plans, when it
 * ends. `action` adds a control to a row (the admin's "End plan").
 */
export function PurchaseHistory({
  purchases,
  action,
}: {
  purchases: Purchase[];
  action?: (purchase: Purchase) => React.ReactNode;
}) {
  const [all, setAll] = useState(false);
  if (purchases.length === 0) {
    return <p className="text-ink-600 text-sm">Nothing bought yet.</p>;
  }
  const hidden = purchases.length - SHOWN_AT_FIRST;
  const shown =
    all || hidden <= 0 ? purchases : purchases.slice(0, SHOWN_AT_FIRST);
  return (
    <>
      <ul className="divide-ink-100 divide-y">
        {shown.map((p) => {
          const status = STATUS[p.status];
          const end = p.endedAt ?? p.expiresAt;
          return (
            <li
              key={p.id}
              className="flex flex-wrap items-center gap-x-4 gap-y-1.5 py-3"
            >
              <div className="min-w-0 flex-1">
                <p className="text-ink-950 text-sm font-semibold">
                  {p.kind === "plan" ? `${p.name} plan` : p.name}
                </p>
                <p className="text-ink-600 mt-0.5 text-xs">
                  Bought {formatDate(p.createdAt)}
                  {p.kind === "service" && p.expiresAt && (
                    <>
                      {" · "}Use by {formatDay(p.expiresAt)}
                    </>
                  )}
                  {p.kind === "plan" && end && (
                    <>
                      {" · "}
                      {p.status === "active" ? "Ends" : "Ended"}{" "}
                      {formatDay(end)}
                    </>
                  )}
                  {p.kind === "plan" && p.cancelledAt && (
                    <>
                      {" · "}Cancelled {formatDay(p.cancelledAt)}
                    </>
                  )}
                </p>
                {p.refund && (
                  <p
                    className={`mt-0.5 text-xs font-medium ${REFUND[p.refund.status].tone}`}
                  >
                    Refunded {formatPrice(p.refund.amountCents)} on{" "}
                    {formatDay(p.refund.createdAt)} ·{" "}
                    {REFUND[p.refund.status].label}
                  </p>
                )}
              </div>
              <span className="text-ink-900 text-sm font-semibold tabular-nums">
                {formatPrice(p.priceCents)}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${status.tone}`}
              >
                {status.label}
              </span>
              {action?.(p)}
            </li>
          );
        })}
      </ul>
      {hidden > 0 && (
        <button
          type="button"
          onClick={() => setAll(!all)}
          aria-expanded={all}
          className="text-aqua-800 hover:bg-aqua-50 mt-1 inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold"
        >
          {all ? "Show fewer" : `Show all ${purchases.length} purchases`}
          <ChevronDown
            aria-hidden="true"
            className={`size-4 transition-transform ${all ? "rotate-180" : ""}`}
          />
        </button>
      )}
    </>
  );
}
