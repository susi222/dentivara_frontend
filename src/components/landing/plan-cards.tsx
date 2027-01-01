"use client";

import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { BillingSwitch } from "@/components/plans/billing-switch";
import { cardFor, PLAN_CARDS, type Billing } from "@/content/plans";

/** The home page's plan cards, with the Monthly / Yearly switch above them. */
export function PlanCards() {
  const [billing, setBilling] = useState<Billing>("yearly");
  return (
    <>
      <div className="mb-5 flex justify-center sm:justify-start">
        <BillingSwitch
          value={billing}
          onChange={setBilling}
          name="home-billing"
        />
      </div>
      <ul className="grid items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {PLAN_CARDS.map((card) => cardFor(card, billing)).map((p) => (
          <li
            key={p.name}
            className={`reveal relative flex flex-col overflow-hidden rounded-[2rem] p-6 transition-transform duration-300 hover:-translate-y-1 ${
              p.highlighted
                ? "bg-ink-900 shadow-lift text-white"
                : "border-ink-100 shadow-soft border bg-white"
            }`}
          >
            {p.highlighted && (
              <>
                <div
                  aria-hidden="true"
                  className="bg-aqua-500/30 absolute -top-24 -right-24 size-64 rounded-full blur-3xl"
                />
                <p className="bg-aqua-400 text-ink-950 absolute top-5 right-5 rounded-full px-3 py-1 text-xs font-bold tracking-wide uppercase">
                  Best value
                </p>
              </>
            )}
            <h3 className="font-display relative text-2xl font-medium">
              {p.name}
            </h3>
            <p className="relative mt-3 flex flex-wrap items-baseline gap-x-2">
              <span className="font-display text-5xl font-medium tracking-tight">
                {p.price}
              </span>
              {p.cadence && (
                <span
                  className={`text-sm ${p.highlighted ? "text-ink-300" : "text-ink-600"}`}
                >
                  {p.cadence}
                </span>
              )}
            </p>
            <p
              className={`relative mt-3 text-sm font-semibold ${p.highlighted ? "text-aqua-300" : "text-aqua-700"}`}
            >
              {p.tagline}
            </p>
            <hr
              className={`relative my-4 ${p.highlighted ? "border-white/15" : "border-ink-100"}`}
            />
            <ul className="relative space-y-2.5">
              {p.features.map((f) => (
                <li key={f} className="flex gap-3">
                  <span
                    className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full ${p.highlighted ? "bg-aqua-400 text-ink-950" : "bg-aqua-100 text-aqua-700"}`}
                  >
                    <Check
                      aria-hidden="true"
                      className="size-3"
                      strokeWidth={3.5}
                    />
                  </span>
                  <span
                    className={p.highlighted ? "text-ink-100" : "text-ink-700"}
                  >
                    {f}
                  </span>
                </li>
              ))}
            </ul>
            {/* Free: sign up. A paid plan: My plan, where it can be added to the cart
                (visitors log in or sign up first, then come back there). */}
            <div className="relative mt-auto pt-6">
              <Link
                href={p.id === "free" ? "/register" : "/plan"}
                className={`inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full px-5 text-sm font-semibold transition-colors ${
                  p.highlighted
                    ? "bg-aqua-400 text-ink-950 hover:bg-aqua-300"
                    : "bg-ink-900 hover:bg-ink-800 text-white"
                }`}
              >
                {p.id === "free" ? "Start free" : `Choose ${p.name}`}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </li>
        ))}
      </ul>
      <p className="text-ink-700 mt-4 text-sm">
        Refunds: Yearly, Pro and Premium are refunded in full if you cancel
        within 7 days; after that, the months started are charged and the rest
        is refunded. Monthly is not refundable.{" "}
        <Link
          href="/terms#payments"
          className="text-aqua-700 font-semibold underline underline-offset-2"
        >
          Payment and refund terms
        </Link>
      </p>
    </>
  );
}
