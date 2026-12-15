import type { Application } from "@/lib/profile/types";
import { deadline, type Deadline } from "@/lib/schools/deadline";
import type { SchoolSummary } from "@/lib/schools/types";

export type NextDeadline = {
  school: SchoolSummary;
  deadline: Extract<Deadline, { status: "upcoming" }>;
  /** Why it is listed: in Apply & Track and not applied yet, saved, or any other school. */
  reason: "applying" | "saved" | "other";
};

/** How many deadlines the dashboard lists. */
export const DEADLINE_COUNT = 4;

/**
 * The next deadlines that matter to the user, soonest first. `yours` are schools in Apply &
 * Track that they haven't applied to yet, and saved schools. When there are fewer than `count`
 * of those, `others` fills up with the soonest deadlines of the remaining schools.
 */
export function nextDeadlines(
  applications: Application[],
  saved: SchoolSummary[],
  all: SchoolSummary[],
  today: Date = new Date(),
  count = DEADLINE_COUNT,
): { yours: NextDeadline[]; others: NextDeadline[] } {
  const seen = new Set<string>();

  function upcoming(
    schools: SchoolSummary[],
    reason: NextDeadline["reason"],
  ): NextDeadline[] {
    return schools.flatMap((school) => {
      if (seen.has(school.slug)) return [];
      seen.add(school.slug);
      const d = deadline(school.deadlineDate, today);
      return d.status === "upcoming" ? [{ school, deadline: d, reason }] : [];
    });
  }
  const soonest = (list: NextDeadline[], max: number) =>
    list
      .sort((a, b) => a.deadline.daysLeft - b.deadline.daysLeft)
      .slice(0, max);

  // Once the user has applied (or has a decision), that school's deadline no longer matters.
  for (const { school, application } of applications) {
    if (application.submitted || application.decision !== null) {
      seen.add(school.slug);
    }
  }

  const tracked = applications.map((a) => a.school);
  const yours = soonest(
    [...upcoming(tracked, "applying"), ...upcoming(saved, "saved")],
    count,
  );
  const others = soonest(upcoming(all, "other"), count - yours.length);
  return { yours, others };
}

/** "Today", "Tomorrow" or "46 days left". */
export function daysLeftText(days: number): string {
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return `${days} days left`;
}
