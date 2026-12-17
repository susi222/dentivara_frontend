"use client";

import {
  ArrowRight,
  Bookmark,
  CalendarClock,
  Check,
  ChevronDown,
  CircleCheckBig,
  GraduationCap,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { LoadError } from "@/components/status/load-error";
import { daysLeftText, type DeadlineRow } from "@/lib/dashboard/next-deadlines";
import { SOON_DAYS } from "@/lib/schools/deadline";
import { useDashboard } from "./dashboard-data";
import { GetStarted } from "./get-started";

/** Schools listed in the "not saved" box; the rest are on the Schools page. */
const NOT_SAVED_SHOWN = 10;

/** Everything under the banner: the Get started guide, then the deadlines. */
export function DashboardOverview() {
  const state = useDashboard();
  if (state.status === "error") return <LoadError what="your dashboard" />;
  if (state.status === "loading") return <OverviewSkeleton />;
  const { profile, readiness, applications, deadlines } = state.data;
  const upcoming = (rows: DeadlineRow[]) =>
    rows.filter((r) => r.deadline.status === "upcoming").length;
  const schools = (n: number) => `${n} ${n === 1 ? "school" : "schools"}`;

  // Every school, saved or not, counted once.
  const { overall } = deadlines;
  const summary = [
    {
      label: "Completed",
      hint: "Applied",
      value: overall.completed,
      tone: "text-emerald-700",
    },
    {
      label: "In progress",
      hint: "Still open",
      value: overall.inProgress,
      tone: "text-aqua-700",
    },
    {
      label: "Closed",
      hint: "Date passed",
      value: overall.closed,
      tone: "text-coral-700",
    },
    {
      label: "No date",
      hint: "Not published",
      value: overall.noDate,
      tone: "text-ink-600",
    },
  ];
  const total = summary.reduce((sum, s) => sum + s.value, 0);
  const savedUpcoming = upcoming(deadlines.saved);
  const otherUpcoming = upcoming(deadlines.notSaved);
  // Every school that is neither saved nor applied to, so the three rows add up to the total.
  const notSavedCount =
    total - deadlines.saved.length - deadlines.applied.length;

  return (
    <div className="space-y-5">
      <GetStarted
        profile={profile}
        readiness={readiness}
        applications={applications}
      />
      <section
        aria-labelledby="deadlines-title"
        className="border-ink-100 rounded-3xl border bg-white p-4 shadow-[0_16px_40px_-24px_rgb(11_53_80/0.5)] sm:p-5"
      >
        <div className="flex items-baseline justify-between gap-3">
          <h2
            id="deadlines-title"
            className="font-heading text-ink-950 flex scroll-mt-24 items-center gap-2.5 text-lg font-bold tracking-tight sm:text-xl"
          >
            <CalendarClock
              aria-hidden="true"
              className="text-aqua-700 size-5 shrink-0"
            />
            Deadlines
          </h2>
          <span className="text-ink-600 text-sm">All {total} schools</span>
        </div>

        <ul
          aria-label="Your deadlines"
          className="bg-enamel mt-4 grid grid-cols-2 gap-y-4 rounded-2xl py-4 text-center sm:grid-cols-4"
        >
          {summary.map((s) => (
            <li key={s.label}>
              <span
                className={`font-heading block text-3xl leading-none font-extrabold tabular-nums ${s.tone}`}
              >
                {s.value}
              </span>
              <span className="text-ink-950 mt-1 block text-sm font-semibold">
                {s.label}
              </span>
              <span className="text-ink-600 block text-xs">{s.hint}</span>
            </li>
          ))}
        </ul>

        <div className="divide-ink-100 mt-3 divide-y">
          <DeadlineBox
            id="saved"
            icon={Bookmark}
            title="Saved schools"
            note={
              deadlines.saved.length === 0
                ? "None yet"
                : `${schools(deadlines.saved.length)} · ${savedUpcoming} upcoming`
            }
            rows={deadlines.saved}
            empty="You haven't saved any schools yet, or you've applied to all of them."
            link={{ href: "/saved", label: "Open Saved" }}
          />
          <DeadlineBox
            id="applied"
            icon={CircleCheckBig}
            title="Applied schools"
            note={
              deadlines.applied.length === 0
                ? "None yet"
                : `${schools(deadlines.applied.length)} · all completed`
            }
            rows={deadlines.applied}
            empty="You haven't marked any school as applied yet. Do it in Apply & Track once you've applied on CAAPID."
            link={{ href: "/applications", label: "Open Apply & Track" }}
          />
          <DeadlineBox
            id="not-saved"
            icon={GraduationCap}
            title="Not saved"
            note={`${schools(notSavedCount)} · ${otherUpcoming} upcoming`}
            rows={deadlines.notSaved}
            max={NOT_SAVED_SHOWN}
            empty="No upcoming deadlines at other schools."
            link={{ href: "/schools", label: "See all schools" }}
          />
        </div>
      </section>
    </div>
  );
}

/** One group of schools: a row that opens to list their deadlines. */
function DeadlineBox({
  id,
  icon: Icon,
  title,
  note,
  rows,
  max,
  empty,
  link,
}: {
  id: string;
  icon: LucideIcon;
  title: string;
  note: string;
  rows: DeadlineRow[];
  /** List at most this many; the link leads to the rest. */
  max?: number;
  empty: string;
  link: { href: string; label: string };
}) {
  const shown = max === undefined ? rows : rows.slice(0, max);
  return (
    <details data-testid={`deadlines-${id}`} className="group">
      <summary className="hover:bg-enamel -mx-2 flex min-h-16 cursor-pointer list-none items-center gap-3 rounded-2xl px-2 py-3 [&::-webkit-details-marker]:hidden">
        <span className="bg-aqua-50 text-aqua-700 grid size-10 shrink-0 place-items-center rounded-full">
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="text-ink-950 block font-semibold">{title}</span>
          <span className="text-ink-600 block text-sm">{note}</span>
        </span>
        <span className="text-aqua-700 flex shrink-0 items-center gap-1 text-sm font-semibold">
          <span className="max-sm:sr-only">
            <span className="group-open:hidden">Show</span>
            <span className="hidden group-open:inline">Hide</span>
          </span>
          <ChevronDown
            aria-hidden="true"
            className="size-5 transition-transform group-open:rotate-180"
          />
        </span>
      </summary>

      <div className="pb-2 sm:pl-[52px]">
        {rows.length === 0 ? (
          <p className="text-ink-700 py-2 text-sm">{empty}</p>
        ) : (
          <ul className="divide-ink-100 divide-y">
            {shown.map((row) => (
              <DeadlineItem key={row.school.slug} row={row} />
            ))}
          </ul>
        )}
        <Link
          href={link.href}
          className="text-aqua-700 hover:text-ink-950 inline-flex min-h-11 items-center gap-1 text-sm font-semibold"
        >
          {max !== undefined && rows.length > max
            ? `${link.label} (${rows.length - max} more)`
            : link.label}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </details>
  );
}

function DeadlineItem({ row }: { row: DeadlineRow }) {
  const { school, deadline: d, applied, tracked } = row;
  let status: ReactNode;
  let tone: string;
  if (applied) {
    status = (
      <>
        <Check aria-hidden="true" className="size-4" strokeWidth={3} />
        Applied
      </>
    );
    tone = "text-emerald-700";
  } else if (d.status === "upcoming") {
    status = daysLeftText(d.daysLeft);
    tone = d.daysLeft <= SOON_DAYS ? "text-coral-700" : "text-aqua-700";
  } else if (d.status === "passed") {
    status = "Closed";
    tone = "text-ink-600";
  } else {
    status = "No date yet";
    tone = "text-ink-600";
  }

  return (
    <li
      data-testid="deadline-row"
      className="flex flex-wrap items-center gap-x-4 gap-y-0.5 py-2.5"
    >
      <span className="text-ink-950 w-28 shrink-0 text-sm font-semibold tabular-nums">
        {d.status === "none"
          ? "–"
          : d.date.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
      </span>
      <span className="min-w-0 flex-1 basis-48">
        <Link
          href={`/schools/${school.slug}`}
          className="text-ink-900 hover:text-aqua-700 font-medium hover:underline"
        >
          {school.name}
        </Link>
        {tracked && !applied && (
          <span className="text-ink-600 ml-2 text-xs">
            In Apply &amp; Track
          </span>
        )}
      </span>
      <span
        className={`inline-flex shrink-0 items-center gap-1 text-sm font-semibold ${tone}`}
      >
        {status}
      </span>
    </li>
  );
}

function OverviewSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading your dashboard"
      className="border-ink-100 h-80 animate-pulse rounded-3xl border bg-white"
    />
  );
}
