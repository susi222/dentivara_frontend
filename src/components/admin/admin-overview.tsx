"use client";

import { CalendarClock, Gem, MailX, ShoppingBag, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { StatTiles } from "@/components/ui/stat-tiles";
import { PLAN_NAMES, SERVICE_CARDS, type PlanId } from "@/content/plans";
import { api } from "@/lib/profile/api";
import { formatDay } from "@/components/admin/format";
import type { AdminStats, UnsubscribeReport } from "@/lib/admin/types";

const PLAN_ORDER: PlanId[] = ["free", "monthly", "yearly", "pro", "premium"];

/** The unsubscribe reasons, in the order the page asks them. */
const REASON_LABELS: Record<keyof UnsubscribeReport["reasons"], string> = {
  too_many: "Too many emails",
  not_relevant: "Not relevant",
  not_asked: "Didn't ask for them",
  done_applying: "Finished applying",
  other: "Something else",
  none: "Didn't say",
};

const SOURCE_LABELS: Record<
  UnsubscribeReport["latest"][number]["source"],
  string
> = {
  email_link: "Email link",
  one_click: "Email app button",
  profile: "Profile",
};

/** Short names for the single services, so the bars line up. */
const SERVICE_SHORT: Record<string, string> = {
  interview_prep: "Interview prep",
  mock_interview: "Mock interview",
  bench_prep: "Bench test prep",
  documents: "Documents review",
  caapid_filing: "CAAPID help",
};

type Bar = { key: string; label: string; count: number; href?: string };

/** Horizontal bars, longest = the biggest count, with the number at the end. */
function Bars({
  title,
  note,
  bars,
  tone,
}: {
  title: string;
  note: string;
  bars: Bar[];
  tone: string;
}) {
  const max = Math.max(1, ...bars.map((b) => b.count));
  return (
    <section
      aria-label={title}
      className="border-ink-100 rounded-3xl border bg-white p-6"
    >
      <h2 className="text-ink-950 text-lg font-semibold">{title}</h2>
      <p className="text-ink-600 mt-1 text-sm">{note}</p>
      <ul className="mt-4 space-y-3">
        {bars.map((bar) => {
          const row = (
            <>
              <span className="text-ink-800 w-28 shrink-0 text-sm sm:w-36">
                {bar.label}
              </span>
              <span className="bg-ink-100 h-3 flex-1 overflow-hidden rounded-full">
                <span
                  className={`block h-full rounded-full ${tone}`}
                  style={{ width: `${(bar.count / max) * 100}%` }}
                />
              </span>
              <span className="text-ink-950 w-10 shrink-0 text-right text-sm font-semibold tabular-nums">
                {bar.count}
              </span>
            </>
          );
          return (
            <li key={bar.key}>
              {bar.href ? (
                <Link
                  href={bar.href}
                  title={`See the ${bar.label} users`}
                  className="hover:bg-aqua-50 -mx-2 flex min-h-11 items-center gap-3 rounded-xl px-2"
                >
                  {row}
                </Link>
              ) : (
                <div className="flex min-h-11 items-center gap-3">{row}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/**
 * The super admin's overview: applicants, plans and single services at a glance. No money
 * figures, only counts.
 */
export function AdminOverview() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    api<AdminStats>("/api/admin/stats", { signal: controller.signal })
      .then(setStats)
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error(error);
        setFailed(true);
      });
    return () => controller.abort();
  }, []);

  if (failed) {
    return (
      <p
        role="alert"
        className="border-ink-100 text-ink-700 rounded-2xl border bg-white p-6"
      >
        The figures couldn&apos;t load. Refresh the page to try again.
      </p>
    );
  }

  const dash = "–";
  const plans = stats?.plans;
  const services = stats?.services;
  const paid = plans
    ? plans.monthly + plans.yearly + plans.pro + plans.premium
    : null;
  const bought = services
    ? Object.values(services).reduce((sum, n) => sum + n, 0)
    : null;

  return (
    <div className="space-y-6">
      <StatTiles
        label="Overview"
        items={[
          {
            icon: Users,
            value: stats ? stats.applicants : dash,
            label: stats?.applicants === 1 ? "Applicant" : "Applicants",
            note: stats ? `+${stats.newThisWeek} this week` : undefined,
            href: "/admin",
          },
          {
            icon: Gem,
            value: paid ?? dash,
            label: "On a paid plan",
            note:
              stats && plans ? `of ${stats.applicants} applicants` : undefined,
            tone: "blue",
          },
          {
            icon: CalendarClock,
            value: stats?.endingSoon ?? dash,
            label: "Plans ending soon",
            note: "In the next 30 days",
            tone: "amber",
          },
          {
            icon: ShoppingBag,
            value: bought ?? dash,
            label: "Single services bought",
            note: "Since the start",
            tone: "green",
          },
        ]}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        {plans ? (
          <Bars
            title="Applicants by plan"
            note="The plan each applicant is on today. Open one to see those users."
            tone="bg-aqua-500"
            bars={PLAN_ORDER.map((id) => ({
              key: id,
              label: PLAN_NAMES[id],
              count: plans[id],
              href: `/admin?plan=${id}`,
            }))}
          />
        ) : (
          <Placeholder />
        )}
        {services ? (
          <Bars
            title="Single services bought"
            note="How many of each have been bought, by all applicants."
            tone="bg-aqua-700"
            bars={SERVICE_CARDS.map((s) => ({
              key: s.id,
              label: SERVICE_SHORT[s.id] ?? s.name,
              count: services[s.id] ?? 0,
            }))}
          />
        ) : (
          <Placeholder />
        )}
      </div>
      <Unsubscribes />
      <p className="text-ink-600 text-sm">
        Session bookings will show here once booking is added.
      </p>
    </div>
  );
}

/** Why people turned off the tips emails: a count per reason and the latest with notes. */
function Unsubscribes() {
  const [report, setReport] = useState<UnsubscribeReport | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    api<UnsubscribeReport>("/api/admin/unsubscribes", {
      signal: controller.signal,
    })
      .then(setReport)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, []);

  if (failed) {
    return (
      <p role="alert" className="text-ink-700 text-sm">
        The unsubscribe figures couldn&apos;t load.
      </p>
    );
  }
  if (!report) return <Placeholder />;
  const reasons = Object.keys(REASON_LABELS) as (keyof typeof REASON_LABELS)[];
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Bars
        title="Why people unsubscribed"
        note={`From the tips and updates emails: ${report.total} in all, ${report.last30Days} in the last 30 days.`}
        tone="bg-coral-500"
        bars={reasons.map((r) => ({
          key: r,
          label: REASON_LABELS[r],
          count: report.reasons[r],
        }))}
      />
      <section
        aria-label="Latest unsubscribes"
        className="border-ink-100 rounded-3xl border bg-white p-6"
      >
        <h2 className="text-ink-950 flex items-center gap-2 text-lg font-semibold">
          <MailX aria-hidden="true" className="text-ink-600 size-5" />
          Latest unsubscribes
        </h2>
        {report.latest.length === 0 ? (
          <p className="text-ink-600 mt-3 text-sm">
            Nobody has unsubscribed yet.
          </p>
        ) : (
          <ul className="divide-ink-100 mt-3 divide-y">
            {report.latest.map((u) => (
              <li key={u.id} className="py-3 text-sm">
                <p className="text-ink-950 font-medium">
                  {u.user ? (
                    <Link
                      href={`/admin/users/${encodeURIComponent(u.user.id)}`}
                      className="hover:text-aqua-700 underline-offset-2 hover:underline"
                    >
                      {u.user.name}
                    </Link>
                  ) : (
                    "Deleted account"
                  )}
                  <span className="text-ink-600 font-normal">
                    {" · "}
                    {u.reason
                      ? (REASON_LABELS[
                          u.reason as keyof typeof REASON_LABELS
                        ] ?? u.reason)
                      : REASON_LABELS.none}
                  </span>
                </p>
                {u.note && (
                  <p className="text-ink-800 mt-1 whitespace-pre-line">
                    &ldquo;{u.note}&rdquo;
                  </p>
                )}
                <p className="text-ink-600 mt-1 text-xs">
                  {formatDay(u.createdAt)} · {SOURCE_LABELS[u.source]}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Placeholder() {
  return (
    <div
      aria-hidden="true"
      className="border-ink-100 h-72 animate-pulse rounded-3xl border bg-white"
    />
  );
}
