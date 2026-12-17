import type { Application } from "@/lib/profile/types";
import { deadline, type Deadline } from "@/lib/schools/deadline";
import type { SchoolSummary } from "@/lib/schools/types";

export type DeadlineRow = {
  school: SchoolSummary;
  deadline: Deadline;
  /** Marked as applied in Apply & Track (or the school has decided). */
  applied: boolean;
  /** In Apply & Track. */
  tracked: boolean;
};

export type DeadlineGroups = {
  /** Schools the user has applied to. */
  applied: DeadlineRow[];
  /** Saved schools not applied to yet. */
  saved: DeadlineRow[];
  /**
   * Schools not saved and not applied to: those in Apply & Track first (whatever their date),
   * then every other school with an upcoming deadline.
   */
  notSaved: DeadlineRow[];
  /** Every school, saved or not, counted once. */
  overall: {
    /** Applied to. */
    completed: number;
    /** Not applied yet, deadline still ahead. */
    inProgress: number;
    /** Not applied, deadline passed. */
    closed: number;
    /** Not applied, no date published. */
    noDate: number;
  };
};

function time(d: Deadline): number {
  return d.status === "none" ? Infinity : d.date.getTime();
}

/** Upcoming deadlines first (soonest first), then passed ones (latest first), then no date. */
function rank(d: Deadline): number {
  return d.status === "upcoming" ? 0 : d.status === "passed" ? 1 : 2;
}

function sorted(rows: DeadlineRow[]): DeadlineRow[] {
  return rows.sort(
    (a, b) =>
      rank(a.deadline) - rank(b.deadline) ||
      (a.deadline.status === "passed"
        ? time(b.deadline) - time(a.deadline)
        : time(a.deadline) - time(b.deadline)) ||
      a.school.name.localeCompare(b.school.name),
  );
}

/**
 * The deadlines in the three boxes on the dashboard, each school in exactly one of them:
 * applied to, saved (not applied yet), and not saved.
 */
export function deadlineGroups(
  applications: Application[],
  saved: SchoolSummary[],
  all: SchoolSummary[],
  today: Date = new Date(),
): DeadlineGroups {
  const tracking = new Map(
    applications.map(({ school, application }) => [
      school.slug,
      application.submitted || application.decision !== null,
    ]),
  );
  const savedSlugs = new Set(saved.map((s) => s.slug));
  const groups: Omit<DeadlineGroups, "overall"> = {
    applied: [],
    saved: [],
    notSaved: [],
  };
  const overall = { completed: 0, inProgress: 0, closed: 0, noDate: 0 };
  const seen = new Set<string>();

  // Every school the user knows about: tracked and saved ones first, in case the full list
  // of schools couldn't be loaded.
  for (const school of [
    ...applications.map((a) => a.school),
    ...saved,
    ...all,
  ]) {
    if (seen.has(school.slug)) continue;
    seen.add(school.slug);
    const row: DeadlineRow = {
      school,
      deadline: deadline(school.deadlineDate, today),
      applied: tracking.get(school.slug) === true,
      tracked: tracking.has(school.slug),
    };
    if (row.applied) overall.completed += 1;
    else if (row.deadline.status === "upcoming") overall.inProgress += 1;
    else if (row.deadline.status === "passed") overall.closed += 1;
    else overall.noDate += 1;

    if (row.applied) groups.applied.push(row);
    else if (savedSlugs.has(school.slug)) groups.saved.push(row);
    else if (row.tracked || row.deadline.status === "upcoming") {
      groups.notSaved.push(row);
    }
  }

  return {
    applied: sorted(groups.applied),
    saved: sorted(groups.saved),
    // Schools in Apply & Track first, so they aren't lost among the rest.
    notSaved: [
      ...sorted(groups.notSaved.filter((r) => r.tracked)),
      ...sorted(groups.notSaved.filter((r) => !r.tracked)),
    ],
    overall,
  };
}

/** "Today", "Tomorrow" or "46 days left". */
export function daysLeftText(days: number): string {
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return `${days} days left`;
}
