import { describe, expect, it } from "vitest";
import { daysLeftText, deadlineGroups } from "@/lib/dashboard/next-deadlines";
import type { Application } from "@/lib/profile/types";
import type { SchoolSummary } from "@/lib/schools/types";

const today = new Date(2026, 11, 14); // December 14, 2026

const school = (slug: string, deadlineDate: string) =>
  ({ slug, name: slug, deadlineDate }) as SchoolSummary;

const application = (
  s: SchoolSummary,
  steps: Partial<Application["application"]> = {},
) =>
  ({
    school: s,
    application: { submitted: false, decision: null, ...steps },
  }) as Application;

const slugs = (rows: { school: SchoolSummary }[]) =>
  rows.map((r) => r.school.slug);

const jan = school("jan", "2027-01-10");
const feb = school("feb", "2027-02-10");
const mar = school("mar", "--03-10");
const apr = school("apr", "2027-04-10");
const may = school("may", "2027-05-10");
const past = school("past", "2026-12-13");
const older = school("older", "2026-10-01");
const none = school("none", "");
const all = [may, past, apr, none, jan, mar, feb, older];

describe("deadlineGroups", () => {
  it("shows a new user the upcoming deadlines of every school, soonest first", () => {
    const groups = deadlineGroups([], [], all, today);
    expect(groups.applied).toEqual([]);
    expect(groups.saved).toEqual([]);
    expect(slugs(groups.notSaved)).toEqual(["jan", "feb", "mar", "apr", "may"]);
    expect(groups.overall).toEqual({
      completed: 0,
      inProgress: 5,
      closed: 2,
      noDate: 1,
    });
  });

  it("puts each school in one box: applied, saved, or not saved", () => {
    const groups = deadlineGroups(
      [
        application(jan, { submitted: true }), // applied and saved: Applied
        application(older, { decision: "rejected" }), // decided: Applied
        application(feb), // tracked, not saved: Not saved, even when...
        application(past), // ...its date has passed
        application(apr), // tracked and saved: Saved
      ],
      [jan, apr, may, none, older],
      all,
      today,
    );
    expect(slugs(groups.applied)).toEqual(["jan", "older"]);
    expect(groups.applied.every((r) => r.applied)).toBe(true);
    // Upcoming soonest first, then no date.
    expect(slugs(groups.saved)).toEqual(["apr", "may", "none"]);
    expect(groups.saved[0].tracked).toBe(true);
    // Apply & Track schools first, then the other upcoming ones.
    expect(slugs(groups.notSaved)).toEqual(["feb", "past", "mar"]);
    // Every school counted once: jan and older applied; past closed; none has no date.
    expect(groups.overall).toEqual({
      completed: 2,
      inProgress: 4,
      closed: 1,
      noDate: 1,
    });
  });
});

describe("daysLeftText", () => {
  it("reads naturally", () => {
    expect([0, 1, 46].map(daysLeftText)).toEqual([
      "Today",
      "Tomorrow",
      "46 days left",
    ]);
  });
});
