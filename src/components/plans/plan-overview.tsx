"use client";

import { Check, Gem } from "lucide-react";
import { useEffect, useState } from "react";
import { formatDate } from "@/components/admin/format";
import { LoadError } from "@/components/status/load-error";
import { legal } from "@/content/legal";
import {
  BUY_NOTE,
  FREE_LIMITS,
  PLAN_CARDS,
  PLAN_NAMES,
  cardFor,
  type Billing,
  SERVICE_CARDS,
  type PlanId,
  type PlanSummary,
} from "@/content/plans";
import { redirectToLogin } from "@/lib/auth/client";
import { load } from "@/lib/load";
import { BillingSwitch } from "./billing-switch";
import { PurchaseHistory } from "./purchase-history";

/** Higher includes everything below; only higher plans are offered. */
const RANK: Record<PlanId, number> = {
  free: 0,
  monthly: 1,
  yearly: 1,
  pro: 2,
  premium: 3,
};

/** The My plan page: the plan in force, its dates, the other plans, and the history. */
export function PlanOverview() {
  const [state, setState] = useState<
    | { status: "loading" }
    | { status: "error" }
    | { status: "ready"; summary: PlanSummary }
  >({ status: "loading" });

  // The Monthly / Yearly switch; until it is used, it shows the user's own billing.
  const [chosenBilling, setChosenBilling] = useState<Billing | null>(null);
  // Bumped by "Try again" to load once more.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    load("/api/plan", { signal: controller.signal, cache: "no-store" })
      .then(async (res) => {
        if (res.status === 401) {
          redirectToLogin();
          return;
        }
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        setState({ status: "ready", summary: await res.json() });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error(error);
        setState({ status: "error" });
      });
    return () => controller.abort();
  }, [attempt]);

  if (state.status === "loading") {
    return (
      <div aria-busy="true" className="space-y-5">
        <div className="bg-ink-100 h-36 animate-pulse rounded-3xl" />
        <div className="bg-ink-100 h-72 animate-pulse rounded-3xl" />
      </div>
    );
  }
  if (state.status === "error") {
    return (
      <LoadError
        what="your plan"
        onRetry={() => {
          setState({ status: "loading" });
          setAttempt((n) => n + 1);
        }}
      />
    );
  }

  const { plan, startedAt, expiresAt, purchases } = state.summary;
  const free = plan === "free";
  const billing: Billing =
    chosenBilling ?? (plan === "monthly" ? "monthly" : "yearly");
  const mail = `mailto:${legal.supportEmail}?subject=${encodeURIComponent("DentiVara plan")}`;

  return (
    <div className="space-y-6">
      <section
        aria-labelledby="current-plan"
        className="border-ink-100 shadow-soft rounded-3xl border bg-white p-6"
      >
        <p className="text-ink-600 text-sm font-medium">Your plan</p>
        <h2
          id="current-plan"
          className="font-display text-ink-950 mt-1 flex items-center gap-2 text-3xl font-medium"
        >
          <Gem aria-hidden="true" className="text-aqua-600 size-7" />
          {PLAN_NAMES[plan]}
        </h2>
        {free ? (
          <p className="text-ink-700 mt-2 text-sm">
            You can see full details for {FREE_LIMITS.schools} schools, save{" "}
            {FREE_LIMITS.saved} and track {FREE_LIMITS.tracked}, and try samples
            of every checklist. Upgrade for everything.
          </p>
        ) : (
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="bg-aqua-50 rounded-2xl p-4">
              <dt className="text-ink-600 text-xs font-medium">Started</dt>
              <dd className="text-ink-950 mt-1 text-lg font-semibold">
                {startedAt ? formatDate(startedAt) : "—"}
              </dd>
            </div>
            <div className="bg-aqua-50 rounded-2xl p-4">
              <dt className="text-ink-600 text-xs font-medium">Ends</dt>
              <dd className="text-ink-950 mt-1 text-lg font-semibold">
                {expiresAt ? formatDate(expiresAt) : "—"}
              </dd>
            </div>
          </dl>
        )}
      </section>

      <section aria-labelledby="all-plans">
        <h2
          id="all-plans"
          className="font-display text-ink-950 text-2xl font-medium"
        >
          {free ? "Upgrade your plan" : "All plans"}
        </h2>
        <p className="text-ink-700 mt-1 text-sm">
          {BUY_NOTE}{" "}
          <a
            href={mail}
            className="text-aqua-700 font-semibold underline underline-offset-2"
          >
            {legal.supportEmail}
          </a>
        </p>
        <div className="mt-4">
          <BillingSwitch
            value={billing}
            onChange={setChosenBilling}
            name="plan-billing"
          />
        </div>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {PLAN_CARDS.map((base) => {
            const card = cardFor(base, billing);
            const isCurrent = card.id === plan;
            return (
              <li
                key={base.id}
                className={`flex flex-col rounded-3xl border p-5 ${
                  isCurrent
                    ? "border-aqua-500 ring-aqua-500 bg-white ring-2"
                    : card.highlighted
                      ? "bg-ink-900 border-transparent text-white"
                      : "border-ink-100 bg-white"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold">{card.name}</h3>
                  {isCurrent && (
                    <span className="bg-aqua-100 text-aqua-800 rounded-full px-2.5 py-0.5 text-xs font-semibold">
                      Your plan
                    </span>
                  )}
                </div>
                <p
                  className={`text-sm sm:min-h-[2lh] ${card.highlighted && !isCurrent ? "text-aqua-300" : "text-aqua-700"}`}
                >
                  {card.tagline}
                </p>
                <p className="mt-3">
                  <span className="font-display text-3xl font-medium">
                    {card.price}
                  </span>{" "}
                  <span
                    className={`text-xs ${card.highlighted && !isCurrent ? "text-ink-300" : "text-ink-600"}`}
                  >
                    {card.cadence}
                  </span>
                </p>
                <ul className="mt-3 flex-1 space-y-2">
                  {card.features.map((f) => (
                    <li key={f} className="flex gap-2 text-sm">
                      <Check
                        aria-hidden="true"
                        className="text-aqua-500 mt-0.5 size-4 shrink-0"
                        strokeWidth={3}
                      />
                      {f}
                    </li>
                  ))}
                </ul>
                {!isCurrent &&
                  card.id !== "free" &&
                  RANK[card.id] >= RANK[plan] && (
                    <a
                      href={mail}
                      className={`mt-4 inline-flex min-h-11 items-center justify-center rounded-full px-4 text-sm font-semibold ${
                        card.highlighted
                          ? "bg-aqua-400 text-ink-950 hover:bg-aqua-300"
                          : "bg-ink-900 hover:bg-ink-800 text-white"
                      }`}
                      aria-label={`Contact us to get ${card.name}`}
                    >
                      Get {card.name}
                    </a>
                  )}
              </li>
            );
          })}
        </ul>
      </section>

      <section
        aria-labelledby="services"
        className="border-ink-100 rounded-3xl border bg-white p-6"
      >
        <h2 id="services" className="text-ink-950 text-lg font-semibold">
          Add a single service
        </h2>
        <p className="text-ink-700 mt-1 text-sm">
          Available on any plan, Free included.
        </p>
        <ul className="divide-ink-100 mt-3 divide-y">
          {SERVICE_CARDS.map((s) => (
            <li
              key={s.id}
              className="flex items-center justify-between gap-4 py-2.5 text-sm"
            >
              <span className="text-ink-900">{s.name}</span>
              <span className="text-ink-950 font-semibold tabular-nums">
                {s.price}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="history"
        className="border-ink-100 rounded-3xl border bg-white p-6"
      >
        <h2 id="history" className="text-ink-950 text-lg font-semibold">
          Purchase history
        </h2>
        <div className="mt-2">
          <PurchaseHistory purchases={purchases} />
        </div>
      </section>
    </div>
  );
}
