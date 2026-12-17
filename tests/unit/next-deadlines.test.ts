import { describe, expect, it } from "vitest";
import {
  daysLeftText,
  deadlineData,
  inWindow,
  mySchools,
  urgentDeadlines,
} from "@/lib/dashboard/next-deadlines";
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

const soon = school("soon", "2026-12-18"); // 4 days
const jan = school("jan", "2027-01-10"); // 27 days
const feb = school("feb", "2027-02-10"); // 58 days
const mar = school("mar", "--03-10"); // yearly, 86 days
const may = school("may", "2027-05-10");
const past = school("past", "2026-12-13");
const older = school("older", "2026-10-01");
const none = school("none", "");
const all = [may, past, none, jan, mar, feb, older, soon];

describe("deadlineData", () => {
  it("lists each school once, tagged with what the user did", () => {
    const { rows } = deadlineData(
      [
        application(jan, { submitted: true }), // applied and saved: Applied
        application(older, { decision: "rejected" }), // decided: Applied
        application(feb), // tracked only
      ],
      [jan, may, none],
      all,
      today,
    );
    expect(slugs(rows).sort()).toEqual(
      ["feb", "jan", "mar", "may", "none", "older", "past", "soon"].sort(),
    );
    const tag = (slug: string) => rows.find((r) => r.school.slug === slug)?.tag;
    expect(tag("jan")).toBe("Applied");
    expect(tag("older")).toBe("Applied");
    expect(tag("may")).toBe("Saved");
    expect(tag("feb")).toBe("In Apply & Track");
    expect(tag("soon")).toBeNull();
    expect(rows.find((r) => r.school.slug === "past")?.daysAgo).toBe(1);
  });
});

describe("inWindow", () => {
  const { rows } = deadlineData([], [], all, today);

  it("lists the deadlines this week, this month or in 3 months, soonest first", () => {
    expect(slugs(inWindow(rows, "week"))).toEqual(["soon"]);
    expect(slugs(inWindow(rows, "month"))).toEqual(["soon", "jan"]);
    expect(slugs(inWindow(rows, "quarter"))).toEqual([
      "soon",
      "jan",
      "feb",
      "mar",
    ]);
  });

  it("lists all upcoming deadlines", () => {
    expect(slugs(inWindow(rows, "upcoming"))).toEqual([
      "soon",
      "jan",
      "feb",
      "mar",
      "may",
    ]);
  });

  it("lists passed deadlines, most recent first", () => {
    expect(slugs(inWindow(rows, "passed"))).toEqual(["past", "older"]);
  });
});

describe("mySchools", () => {
  const { rows } = deadlineData(
    [
      application(jan, { submitted: true }), // saved and applied
      application(older, { submitted: true }),
      application(feb), // tracked, not applied
    ],
    [jan, may, none, past],
    all,
    today,
  );

  it("lists every saved school: upcoming, then passed, then no date", () => {
    expect(slugs(mySchools(rows, "saved"))).toEqual([
      "jan",
      "may",
      "past",
      "none",
    ]);
  });

  it("lists every school in Apply & Track, applied or not", () => {
    expect(slugs(mySchools(rows, "tracked"))).toEqual(["jan", "feb", "older"]);
  });

  it("lists every applied school, even when its deadline has passed", () => {
    expect(slugs(mySchools(rows, "applied"))).toEqual(["jan", "older"]);
  });
});

describe("urgentDeadlines", () => {
  it("warns about the user's own schools closing within 2 weeks, not applied to yet", () => {
    const close = school("close", "2026-12-20"); // 6 days
    const { rows } = deadlineData(
      [application(soon), application(close, { submitted: true })],
      [jan, feb, school("tomorrow", "2026-12-15")],
      [...all, close],
      today,
    );
    // soon: tracked, 4 days. tomorrow: saved, 1 day. close: applied. jan: saved, 27 days.
    expect(slugs(urgentDeadlines(rows))).toEqual(["tomorrow", "soon"]);
  });

  it("is empty when the user has no schools closing soon", () => {
    const { rows } = deadlineData([], [], all, today);
    expect(urgentDeadlines(rows)).toEqual([]);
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
