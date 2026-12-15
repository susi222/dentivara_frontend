"use client";

import {
  ArrowRight,
  CalendarClock,
  ClipboardList,
  ExternalLink,
  GraduationCap,
  ListChecks,
  MessageSquareText,
  Scale,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { StatusPill } from "@/components/applications/application-list";
import { useInterviewReadiness } from "@/components/interview-prep/use-interview-readiness";
import { readinessStatus } from "@/components/readiness/readiness-badge";
import { ReadinessRing } from "@/components/readiness/readiness-ring";
import { SchoolBadge } from "@/components/schools/school-badge";
import { LoadError } from "@/components/status/load-error";
import { CAAPID_URL } from "@/content/caapid";
import {
  daysLeftText,
  type NextDeadline,
} from "@/lib/dashboard/next-deadlines";
import type { Application, Readiness } from "@/lib/profile/types";
import { SOON_DAYS } from "@/lib/schools/deadline";
import { useDashboard } from "./dashboard-data";
import { GetStarted } from "./get-started";

/** Applications listed on the dashboard; the rest are on Apply & Track. */
const APPLICATIONS_SHOWN = 4;
/** Steps still to do listed under the readiness score. */
const STEPS_SHOWN = 4;

const CARD =
  "border-ink-100 rounded-3xl border bg-white p-4 shadow-[0_16px_40px_-24px_rgb(11_61_53/0.5)] sm:p-5";
const ROW =
  "hover:bg-enamel relative -mx-2 flex items-center gap-3 rounded-2xl p-2 transition-colors sm:gap-4";
/** The school's name; the whole row is clickable through it. */
const ROW_LINK =
  "text-ink-950 hover:text-aqua-700 block leading-snug font-semibold after:absolute after:inset-0 after:rounded-2xl";

/** Everything under the dashboard's banner, from the user's own data. */
export function DashboardOverview() {
  const state = useDashboard();
  if (state.status === "error") return <LoadError what="your dashboard" />;
  if (state.status === "loading") return <OverviewSkeleton />;
  const { profile, readiness, applications, deadlines } = state.data;

  return (
    <div className="space-y-5">
      <GetStarted
        profile={profile}
        readiness={readiness}
        applications={applications}
      />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-5">
          <Deadlines yours={deadlines.yours} others={deadlines.others} />
          <Applications applications={applications} />
        </div>
        {/* Beside the lists on wide screens, two columns under them on tablets. */}
        <div className="grid items-start gap-5 md:max-xl:grid-cols-2">
          <ReadinessCard readiness={readiness} />
          <div className="space-y-5">
            <InterviewCard />
            <QuickActions />
          </div>
        </div>
      </div>
    </div>
  );
}

function Card({
  id,
  title,
  icon: Icon,
  link,
  children,
}: {
  id: string;
  title: string;
  icon: LucideIcon;
  link?: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className={CARD}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2
          id={id}
          className="font-heading text-ink-950 flex scroll-mt-24 items-center gap-2.5 text-lg font-bold tracking-tight sm:text-xl"
        >
          <Icon aria-hidden="true" className="text-aqua-700 size-5 shrink-0" />
          {title}
        </h2>
        {link && (
          <Link
            href={link.href}
            className="text-aqua-700 hover:text-ink-950 inline-flex min-h-9 shrink-0 items-center gap-1 text-sm font-semibold"
          >
            {link.label}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

/* ---------- Deadlines ---------- */

function Deadlines({
  yours,
  others,
}: {
  yours: NextDeadline[];
  others: NextDeadline[];
}) {
  return (
    <Card
      id="deadlines-title"
      title="Upcoming deadlines"
      icon={CalendarClock}
      link={{ href: "/schools", label: "See all" }}
    >
      {yours.length > 0 && <DeadlineRows items={yours} />}
      {others.length > 0 && (
        <>
          <p
            className={`text-ink-700 mb-2 text-sm ${
              yours.length > 0 ? "border-ink-100 mt-3 border-t pt-4" : ""
            }`}
          >
            {yours.length > 0
              ? "Next at other schools:"
              : "The next deadlines at any school. Save a school, or add it to Apply & Track, to see its deadline here first."}
          </p>
          <DeadlineRows items={others} />
        </>
      )}
      {yours.length + others.length === 0 && (
        <p className="text-ink-700 text-sm">
          No upcoming deadlines to show. Check each school&apos;s official
          website for its dates.
        </p>
      )}
    </Card>
  );
}

const REASONS: Record<NextDeadline["reason"], string | null> = {
  applying: "In Apply & Track",
  saved: "Saved",
  other: null,
};

function DeadlineRows({ items }: { items: NextDeadline[] }) {
  return (
    <ul className="space-y-1">
      {items.map(({ school, deadline: d, reason }) => {
        const soon = d.daysLeft <= SOON_DAYS;
        const details = [
          `${school.city}, ${school.state}`,
          REASONS[reason],
          d.yearly ? "Same date every year" : null,
        ].filter(Boolean);
        return (
          <li key={school.slug} data-testid="deadline-row" className={ROW}>
            <time
              dateTime={isoDate(d.date)}
              className={`grid size-14 shrink-0 place-content-center rounded-2xl text-center ${
                soon
                  ? "bg-coral-100/70 text-coral-700"
                  : "bg-aqua-50 text-aqua-700"
              }`}
            >
              <span className="text-[11px] leading-none font-bold tracking-wide uppercase">
                {d.date.toLocaleDateString("en-US", { month: "short" })}
              </span>{" "}
              <span className="font-heading text-ink-950 text-xl leading-tight font-extrabold tabular-nums">
                {d.date.getDate()}
              </span>
              <span className="sr-only">, {d.date.getFullYear()}</span>
            </time>
            <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-4">
              <div className="min-w-0 flex-1">
                <Link href={`/schools/${school.slug}`} className={ROW_LINK}>
                  {school.name}
                </Link>
                <p className="text-ink-600 mt-0.5 text-sm">
                  {details.join(" · ")}
                </p>
              </div>
              <p
                className={`text-sm font-semibold tabular-nums max-sm:mt-0.5 sm:shrink-0 sm:rounded-full sm:px-3 sm:py-1 sm:text-xs ${
                  soon
                    ? "text-coral-700 sm:bg-coral-100/70"
                    : "text-ink-700 sm:bg-ink-100"
                }`}
              >
                {daysLeftText(d.daysLeft)}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** "2027-01-29" from a local date. */
function isoDate(date: Date): string {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

/* ---------- Applications ---------- */

function Applications({ applications }: { applications: Application[] }) {
  if (applications.length === 0) {
    return (
      <Card
        id="applications-title"
        title="My applications"
        icon={ClipboardList}
      >
        <p className="text-ink-700 text-sm leading-relaxed">
          You aren&apos;t tracking any applications yet. Open a school and
          choose <strong>Add to Apply &amp; Track</strong> to follow it from
          applying to the decision.
        </p>
        <Link
          href="/schools"
          className="bg-aqua-700 hover:bg-ink-900 mt-4 inline-flex min-h-10 items-center gap-2 rounded-full px-5 text-sm font-semibold text-white"
        >
          Explore schools
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </Card>
    );
  }

  const steps = applications.map((item) => item.application);
  const counts = [
    { label: "Tracking", value: steps.length },
    { label: "Applied", value: steps.filter((a) => a.submitted).length },
    {
      label: "Interview invites",
      value: steps.filter((a) => a.invited).length,
    },
    {
      label: "Accepted",
      value: steps.filter((a) => a.decision === "accepted").length,
    },
  ];
  const more = applications.length - APPLICATIONS_SHOWN;

  return (
    <Card
      id="applications-title"
      title="My applications"
      icon={ClipboardList}
      link={{
        href: "/applications",
        label: more > 0 ? `See all ${applications.length}` : "See all",
      }}
    >
      <dl className="bg-enamel mb-3 grid grid-cols-2 gap-y-3 rounded-2xl py-3 text-center sm:grid-cols-4">
        {counts.map((c) => (
          <div key={c.label} className="flex flex-col-reverse justify-end">
            <dt className="text-ink-600 text-xs">{c.label}</dt>
            <dd className="font-heading text-ink-950 text-2xl leading-tight font-extrabold tabular-nums">
              {c.value}
            </dd>
          </div>
        ))}
      </dl>
      <ul className="space-y-1">
        {applications
          .slice(0, APPLICATIONS_SHOWN)
          .map(({ school, application, readiness }) => (
            <li key={school.slug} className={ROW}>
              <SchoolBadge
                slug={school.slug}
                university={school.university || school.name}
                abbreviations={school.abbreviations}
              />
              <div className="min-w-0 flex-1">
                <Link
                  href={`/schools/${school.slug}#readiness`}
                  className={ROW_LINK}
                >
                  {school.name}
                </Link>
                <div className="text-ink-600 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                  <StatusPill steps={application} />
                  {readiness.nextStep && application.decision === null && (
                    <span>Next: {readiness.nextStep}</span>
                  )}
                </div>
              </div>
              <ReadinessRing
                percent={readiness.percent}
                size={56}
                label=""
                headingFont
              />
            </li>
          ))}
      </ul>
    </Card>
  );
}

/* ---------- Readiness, interview prep, quick actions ---------- */

function ReadinessCard({ readiness }: { readiness: Readiness }) {
  const left = readiness.steps.filter((s) => s.state !== "done");
  const done = readiness.steps.length - left.length;
  return (
    <Card id="readiness-title" title="Readiness score" icon={ListChecks}>
      <div className="flex items-center gap-4">
        <ReadinessRing percent={readiness.percent} size={96} headingFont />
        <div className="min-w-0">
          <p className="text-ink-950 font-semibold">
            {readinessStatus(readiness.percent)}
          </p>
          <p className="text-ink-600 mt-0.5 text-sm">
            {done} of {readiness.steps.length} requirements done
          </p>
        </div>
      </div>
      {left.length > 0 && (
        <>
          <p className="text-ink-950 mt-4 text-sm font-semibold">Still to do</p>
          <ul className="text-ink-700 mt-1.5 space-y-1.5 text-sm">
            {left.slice(0, STEPS_SHOWN).map((step) => (
              <li key={step.key} className="flex items-baseline gap-2.5">
                <span
                  aria-hidden="true"
                  className={`size-2 shrink-0 rounded-full ${
                    step.state === "in_progress" ? "bg-amber-500" : "bg-ink-200"
                  }`}
                />
                <span>
                  {step.label}
                  {step.state === "in_progress" && (
                    <span className="text-amber-700"> (in progress)</span>
                  )}
                </span>
              </li>
            ))}
            {left.length > STEPS_SHOWN && (
              <li className="text-ink-600 pl-[18px]">
                and {left.length - STEPS_SHOWN} more
              </li>
            )}
          </ul>
        </>
      )}
      <Link
        href="/preparation"
        className="bg-aqua-700 hover:bg-ink-900 mt-5 flex min-h-10 items-center justify-center rounded-full px-5 text-sm font-semibold text-white"
      >
        {left.length > 0 ? "Update My Requirements" : "View My Requirements"}
      </Link>
    </Card>
  );
}

function InterviewCard() {
  const { readiness, loadFailed } = useInterviewReadiness();
  return (
    <Card
      id="interview-title"
      title="Interview prep"
      icon={MessageSquareText}
      link={{ href: "/interview-prep", label: "Open" }}
    >
      {loadFailed ? (
        <p className="text-ink-700 text-sm">
          We couldn&apos;t load this right now. Open Interview Prep to try
          again.
        </p>
      ) : (
        <div className="space-y-4">
          <Meter label="Interview questions" percent={readiness?.percent} />
          <Meter label="Bench test" percent={readiness?.bench.percent} />
        </div>
      )}
    </Card>
  );
}

function Meter({ label, percent }: { label: string; percent?: number }) {
  return (
    <div>
      <p className="text-ink-700 flex justify-between gap-3 text-sm">
        {label}
        <span className="text-ink-950 font-semibold tabular-nums">
          {percent === undefined ? "–" : `${percent}%`}
        </span>
      </p>
      <div
        aria-hidden="true"
        className="bg-aqua-100 mt-1.5 h-2 overflow-hidden rounded-full"
      >
        <div
          className="bg-aqua-600 h-full rounded-full transition-[width] duration-700"
          style={{ width: `${percent ?? 0}%` }}
        />
      </div>
    </div>
  );
}

const ACTIONS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/schools", label: "Explore schools", icon: GraduationCap },
  { href: "/compare", label: "Compare two schools", icon: Scale },
  { href: "/profile", label: "Update my profile", icon: UserRound },
];
const ACTION =
  "hover:bg-enamel text-ink-900 -mx-2 flex min-h-11 items-center gap-3 rounded-xl px-2 text-[15px] font-medium transition-colors";

function QuickActions() {
  return (
    <section aria-labelledby="actions-title" className={CARD}>
      <h2
        id="actions-title"
        className="font-heading text-ink-950 mb-2 text-lg font-bold tracking-tight sm:text-xl"
      >
        Quick actions
      </h2>
      <ul>
        {ACTIONS.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link href={href} className={ACTION}>
              <Icon aria-hidden="true" className="text-aqua-700 size-5" />
              {label}
            </Link>
          </li>
        ))}
        <li>
          <a
            href={CAAPID_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={ACTION}
          >
            <ExternalLink aria-hidden="true" className="text-aqua-700 size-5" />
            Open CAAPID
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </li>
      </ul>
    </section>
  );
}

function OverviewSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading your dashboard"
      className="grid animate-pulse gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]"
    >
      {["h-96", "h-96", "h-64", "h-64"].map((height, i) => (
        <div
          key={i}
          className={`border-ink-100 rounded-3xl border bg-white ${height}`}
        />
      ))}
    </div>
  );
}
