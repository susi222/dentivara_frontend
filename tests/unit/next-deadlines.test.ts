import { describe, expect, it } from "vitest";
import { daysLeftText, nextDeadlines } from "@/lib/dashboard/next-deadlines";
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

const slugs = (list: { school: SchoolSummary }[]) =>
  list.map((item) => item.school.slug);

const jan = school("jan", "2027-01-10");
const feb = school("feb", "2027-02-10");
const mar = school("mar", "--03-10");
const apr = school("apr", "2027-04-10");
const may = school("may", "2027-05-10");
const past = school("past", "2026-12-13");
const none = school("none", "");
const all = [may, past, apr, none, jan, mar, feb];

describe("nextDeadlines", () => {
  it("gives a new user the next four deadlines of any school", () => {
    const { yours, others } = nextDeadlines([], [], all, today);
    expect(yours).toEqual([]);
    expect(slugs(others)).toEqual(["jan", "feb", "mar", "apr"]);
  });

  it("puts the user's own schools first and fills up to four", () => {
    const { yours, others } = nextDeadlines(
      [application(may)],
      [mar, may, past, none],
      all,
      today,
    );
    expect(yours.map((d) => [d.school.slug, d.reason])).toEqual([
      ["mar", "saved"],
      ["may", "applying"],
    ]);
    expect(slugs(others)).toEqual(["jan", "feb"]);
  });

  it("leaves out schools already applied to or decided, even if saved", () => {
    const { yours, others } = nextDeadlines(
      [
        application(jan, { submitted: true }),
        application(feb, { decision: "rejected" }),
      ],
      [jan],
      all,
      today,
    );
    expect(yours).toEqual([]);
    expect(slugs(others)).toEqual(["mar", "apr", "may"]);
  });

  it("never lists more than four", () => {
    const { yours, others } = nextDeadlines([], all, all, today);
    expect(slugs(yours)).toEqual(["jan", "feb", "mar", "apr"]);
    expect(others).toEqual([]);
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
