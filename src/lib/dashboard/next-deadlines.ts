import type { Application } from "@/lib/profile/types";
import { deadline, type Deadline } from "@/lib/schools/deadline";
import type { SchoolSummary } from "@/lib/schools/types";

/** What the user has done with a school, shown as a tag on its deadline. */
export type SchoolTag = "Applied" | "Saved" | "In Apply & Track" | null;

export type DeadlineRow = {
  school: SchoolSummary;
  deadline: Deadline;
  tag: SchoolTag;
  /** On the user's Saved list (whether or not applied to). */
  saved: boolean;
  /** In Apply & Track (whether or not marked as applied). */
  tracked: boolean;
  /** Marked as applied in Apply & Track, or decided. */
  applied: boolean;
  /** Days since a passed deadline (0 otherwise). */
  daysAgo: number;
};

export type DeadlineData = {
  /** Every school once, including those without a published date. */
  rows: DeadlineRow[];
};

const DAY_MS = 24 * 60 * 60 * 1000;

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/**
 * Every school's deadline for the dashboard, each school once, tagged with what the user has
 * done with it: applied to (marked so in Apply & Track, or decided), saved, or only in Apply &
 * Track. Schools without a published date are included, with a deadline of status "none".
 */
export function deadlineData(
  applications: Application[],
  saved: SchoolSummary[],
  all: SchoolSummary[],
  today: Date = new Date(),
): DeadlineData {
  const tracking = new Map(
    applications.map(({ school, application }) => [
      school.slug,
      application.submitted || application.decision !== null,
    ]),
  );
  const savedSlugs = new Set(saved.map((s) => s.slug));
  const rows: DeadlineRow[] = [];
  const seen = new Set<string>();

  // Tracked and saved schools first, in case the full list of schools couldn't be loaded.
  for (const school of [
    ...applications.map((a) => a.school),
    ...saved,
    ...all,
  ]) {
    if (seen.has(school.slug)) continue;
    seen.add(school.slug);
    const d = deadline(school.deadlineDate, today);
    const applied = tracking.get(school.slug);
    rows.push({
      school,
      deadline: d,
      tag: applied
        ? "Applied"
        : savedSlugs.has(school.slug)
          ? "Saved"
          : applied === false
            ? "In Apply & Track"
            : null,
      saved: savedSlugs.has(school.slug),
      tracked: applied !== undefined,
      applied: applied === true,
      daysAgo:
        d.status === "passed"
          ? Math.round((startOfDay(today) - d.date.getTime()) / DAY_MS)
          : 0,
    });
  }
  return { rows };
}

/** The tabs on the dashboard. */
export const WINDOWS = {
  week: { label: "1 week", short: "1 week", days: 7 },
  month: { label: "1 month", short: "1 month", days: 30 },
  quarter: { label: "3 months", short: "3 months", days: 90 },
  upcoming: { label: "All upcoming", short: "All", days: Infinity },
  passed: { label: "Passed", short: "Passed", days: null },
} as const;
export type DeadlineWindow = keyof typeof WINDOWS;

/**
 * The rows whose deadline falls in the tab: upcoming ones within its number of days (soonest
 * first), or for "passed" the ones whose date has gone (most recent first).
 */
export function inWindow(
  rows: DeadlineRow[],
  window: DeadlineWindow,
): DeadlineRow[] {
  const { days } = WINDOWS[window];
  const byName = (a: DeadlineRow, b: DeadlineRow) =>
    a.school.name.localeCompare(b.school.name);
  if (days === null) {
    return rows
      .filter((r) => r.deadline.status === "passed")
      .sort((a, b) => a.daysAgo - b.daysAgo || byName(a, b));
  }
  return rows
    .filter(
      (r) => r.deadline.status === "upcoming" && r.deadline.daysLeft <= days,
    )
    .sort((a, b) => daysLeft(a) - daysLeft(b) || byName(a, b));
}

const daysLeft = (r: DeadlineRow) =>
  r.deadline.status === "upcoming" ? r.deadline.daysLeft : 0;

/**
 * Which schools the deadlines list shows: all of them, or the user's saved ones, the ones in
 * Apply & Track, or only those marked as applied.
 */
export type SchoolScope = "all" | "saved" | "tracked" | "applied";

/**
 * All of the user's saved, tracked or applied schools with their deadlines: upcoming ones
 * soonest first, then passed ones most recent first, then those without a date.
 */
export function mySchools(
  rows: DeadlineRow[],
  scope: Exclude<SchoolScope, "all">,
): DeadlineRow[] {
  const mine = rows.filter((r) => r[scope]);
  return [
    ...inWindow(mine, "upcoming"),
    ...inWindow(mine, "passed"),
    ...mine
      .filter((r) => r.deadline.status === "none")
      .sort((a, b) => a.school.name.localeCompare(b.school.name)),
  ];
}

/** Days ahead the dashboard warns about the user's own schools. */
export const ALERT_DAYS = 14;

/**
 * The user's own schools (saved or in Apply & Track) not marked as applied whose deadline is
 * within {@link ALERT_DAYS} days, soonest first: what the dashboard's alert warns about.
 */
export function urgentDeadlines(rows: DeadlineRow[]): DeadlineRow[] {
  return inWindow(rows, "upcoming").filter(
    (r) =>
      (r.tag === "Saved" || r.tag === "In Apply & Track") &&
      r.deadline.status === "upcoming" &&
      r.deadline.daysLeft <= ALERT_DAYS,
  );
}

/** "Today", "Tomorrow" or "46 days left". */
export function daysLeftText(days: number): string {
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return `${days} days left`;
}
