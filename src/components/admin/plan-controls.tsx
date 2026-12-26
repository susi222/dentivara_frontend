"use client";

import { Gem } from "lucide-react";
import { useState } from "react";
import { Notice } from "@/components/auth/notice";
import { CancelPlan } from "@/components/plans/cancel-plan";
import { PurchaseHistory } from "@/components/plans/purchase-history";
import {
  GRANTABLE,
  PLAN_NAMES,
  type PaidPlanId,
  type PlanSummary,
  type Purchase,
} from "@/content/plans";
import { formatDay } from "./format";

/**
 * An applicant's plan and purchase history on their admin page. Super admins can also give a
 * plan or service by hand (an offline payment, or testing) and end a running plan early.
 */
export function PlanControls({
  userId,
  name,
  plan: initial,
  superAdmin,
}: {
  userId: string;
  name: string;
  plan: PlanSummary;
  superAdmin: boolean;
}) {
  const [summary, setSummary] = useState(initial);
  const [item, setItem] = useState("");
  const [busy, setBusy] = useState(false);
  // The plan whose end date is being changed, and the date chosen.
  const [editing, setEditing] = useState<{ id: string; day: string } | null>(
    null,
  );
  const [message, setMessage] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  async function send(
    path: string,
    body: object | undefined,
    done: string,
  ): Promise<boolean> {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/accounts/${userId}${path}`, {
        method: "POST",
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const { error, errors } = data as {
          error?: string;
          errors?: Record<string, string[] | undefined>;
        };
        throw new Error(
          error ??
            Object.values(errors ?? {})[0]?.[0] ??
            "Something went wrong. Please try again.",
        );
      }
      setSummary(data as PlanSummary);
      setItem("");
      setMessage({ tone: "success", text: done });
      return true;
    } catch (error) {
      setMessage({ tone: "error", text: (error as Error).message });
      return false;
    } finally {
      setBusy(false);
    }
  }

  function give() {
    const choice = GRANTABLE.find((g) => g.id === item);
    if (!choice) return;
    if (!window.confirm(`Give ${name} the ${choice.label}?`)) return;
    void send("/purchases", { item }, `${name} now has the ${choice.label}.`);
  }

  function end(p: Purchase) {
    if (
      !window.confirm(
        `End ${name}'s ${p.name} plan today? No money is refunded (use Cancel this plan for a refund), and its automatic renewal stops.`,
      )
    )
      return;
    void send(
      `/purchases/${p.id}/end`,
      undefined,
      `The ${p.name} plan has ended.`,
    );
  }

  async function saveEndDate(p: Purchase, day: string) {
    const shown = formatDay(`${day}T23:59:59.999Z`);
    const saved = await send(
      `/purchases/${p.id}/end-date`,
      { endsOn: day },
      `The ${p.name} plan now ends on ${shown}.`,
    );
    if (saved) setEditing(null);
  }

  /** The super admin's buttons on a plan row: change its end date, or end it today. */
  function planActions(p: Purchase) {
    if (p.kind !== "plan") return null;
    if (editing?.id === p.id) {
      return (
        <form
          className="flex basis-full flex-wrap items-center gap-2 sm:basis-auto"
          onSubmit={(e) => {
            e.preventDefault();
            void saveEndDate(p, editing.day);
          }}
        >
          <label className="text-ink-700 text-xs font-medium">
            New end date{" "}
            <input
              type="date"
              required
              value={editing.day}
              min={tomorrow()}
              onChange={(e) => setEditing({ id: p.id, day: e.target.value })}
              className="border-ink-200 text-ink-900 ml-1 min-h-9 rounded-lg border px-2 text-sm"
            />
          </label>
          <button
            type="submit"
            disabled={busy || !editing.day}
            className="bg-ink-900 hover:bg-ink-800 min-h-9 rounded-lg px-3 text-xs font-semibold text-white disabled:opacity-50"
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="border-ink-200 text-ink-900 hover:bg-ink-100 min-h-9 rounded-lg border px-3 text-xs font-semibold"
          >
            Cancel
          </button>
        </form>
      );
    }
    const current = p.endedAt ?? p.expiresAt;
    return (
      <span className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() =>
            setEditing({
              id: p.id,
              day:
                current && current.slice(0, 10) > tomorrow()
                  ? current.slice(0, 10)
                  : tomorrow(),
            })
          }
          disabled={busy}
          className="border-ink-200 text-ink-900 hover:bg-ink-100 min-h-9 rounded-lg border px-3 text-xs font-semibold disabled:opacity-50"
        >
          Change end date
        </button>
        {p.status === "active" && (
          <button
            type="button"
            onClick={() => end(p)}
            disabled={busy}
            className="border-coral-200 text-coral-700 hover:bg-coral-50 min-h-9 rounded-lg border px-3 text-xs font-semibold disabled:opacity-50"
          >
            End plan
          </button>
        )}
      </span>
    );
  }

  return (
    <section
      aria-labelledby="plan-title"
      className="border-ink-100 rounded-2xl border bg-white px-5 py-4"
    >
      <h2
        id="plan-title"
        className="text-ink-950 flex flex-wrap items-center gap-2 font-semibold"
      >
        <Gem aria-hidden="true" className="text-aqua-700 size-4" />
        Plan: {PLAN_NAMES[summary.plan]}
        {summary.expiresAt && (
          <span className="text-ink-600 text-sm font-normal">
            (ends {formatDay(summary.expiresAt)})
          </span>
        )}
      </h2>

      {superAdmin && (
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <label className="min-w-0 flex-1 text-sm">
            <span className="text-ink-700 mb-1 block font-medium">
              Give a plan or service
            </span>
            <select
              value={item}
              onChange={(e) => setItem(e.target.value)}
              disabled={busy}
              className="border-ink-200 text-ink-900 block min-h-11 w-full rounded-xl border bg-white px-3 text-[15px]"
            >
              <option value="">Choose…</option>
              {GRANTABLE.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={give}
            disabled={busy || !item}
            className="bg-ink-900 hover:bg-ink-800 min-h-11 rounded-xl px-4 text-sm font-semibold text-white disabled:opacity-50"
          >
            Give
          </button>
        </div>
      )}
      {superAdmin && summary.plan !== "free" && summary.cancel && (
        <CancelPlan
          key={summary.expiresAt ?? ""}
          plan={summary.plan as PaidPlanId}
          quote={summary.cancel}
          url={`/api/admin/accounts/${userId}/cancel-plan`}
          forUser
          onCancelled={(data) => {
            setSummary(data as PlanSummary);
            setMessage({
              tone: "success",
              text: `${name}'s plan is cancelled.`,
            });
          }}
        />
      )}
      {summary.cancelled && (
        <p className="text-ink-700 mt-3 text-sm">
          Cancelled: the plan stays open to the end of{" "}
          {summary.expiresAt ? formatDay(summary.expiresAt) : "its last day"}.
        </p>
      )}
      {superAdmin && (
        <p className="text-ink-600 mt-1.5 text-xs">
          For payments taken outside the website, or for testing. Plans start
          today. Each change is recorded in the activity log.
        </p>
      )}

      {message && (
        <div className="mt-3" role="status">
          <Notice tone={message.tone}>{message.text}</Notice>
        </div>
      )}

      <h3 className="text-ink-900 mt-4 text-sm font-semibold">
        Purchase history
      </h3>
      <PurchaseHistory
        purchases={summary.purchases}
        action={superAdmin ? planActions : undefined}
      />
    </section>
  );
}

/** Tomorrow as "YYYY-MM-DD" (UTC, as the server checks): the earliest end date allowed. */
function tomorrow() {
  return new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
}
