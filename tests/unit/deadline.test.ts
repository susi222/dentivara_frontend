import { describe, expect, it } from "vitest";
import { withinDeadline } from "@/components/schools/school-browser";
import { deadline, formatDeadline } from "@/lib/schools/deadline";
import type { SchoolSummary } from "@/lib/schools/types";

// A fixed "today" so the tests don't change as real dates pass.
const today = new Date(2026, 10, 21); // November 21, 2026

describe("deadline", () => {
  it("counts the days to a dated deadline", () => {
    const d = deadline("2027-01-29", today);
    expect(d).toMatchObject({
      status: "upcoming",
      yearly: false,
      daysLeft: 69,
    });
    if (d.status !== "none") expect(formatDeadline(d)).toBe("Jan 29, 2027");
  });

  it("marks a dated deadline in the past as passed", () => {
    const d = deadline("2026-06-01", today);
    expect(d.status).toBe("passed");
    if (d.status !== "none") expect(formatDeadline(d)).toBe("Jun 1, 2026");
  });

  it("treats today's deadline as still open", () => {
    expect(deadline("2026-11-21", today)).toMatchObject({
      status: "upcoming",
      daysLeft: 0,
    });
  });

  it("rolls a yearly date to its next occurrence", () => {
    // July 31 has passed this year, so the next one is July 31, 2027.
    const july = deadline("--07-31", today);
    expect(july).toMatchObject({ status: "upcoming", yearly: true });
    if (july.status === "upcoming") {
      expect(july.date.getFullYear()).toBe(2027);
      expect(formatDeadline(july)).toBe("Jul 31");
    }
    // December 1 is still ahead this year.
    expect(deadline("--12-01", today)).toMatchObject({ daysLeft: 10 });
  });

  it("moves a yearly February 29 to February 28 in other years", () => {
    const d = deadline("--02-29", today);
    if (d.status === "upcoming") expect(d.date.getDate()).toBe(28);
  });

  it("returns none for an empty or unknown value", () => {
    expect(deadline("", today).status).toBe("none");
    expect(deadline("July 31", today).status).toBe("none");
  });
});

describe("withinDeadline (dashboard deadline filter)", () => {
  const school = (name: string, deadlineDate: string): SchoolSummary => ({
    slug: name.toLowerCase(),
    name,
    university: "",
    city: "",
    state: "",
    programType: "DDS",
    programDuration: "",
    tuitionFees: "",
    internationalDentistProgram: "Yes - IDP",
    programName: "",
    acceptsInternational: "Yes",
    deadlineDate,
    abbreviations: "",
  });
  const schools = [
    school("Alpha", "2027-01-29"), // 69 days
    school("Bravo", "2026-06-01"), // passed
    school("Charlie", "--12-01"), // 10 days
    school("Delta", ""), // none
    school("Echo", "--05-01"), // 161 days
  ];
  const names = (list: SchoolSummary[]) => list.map((s) => s.name);

  it("keeps every school in A-Z order with no window", () => {
    expect(names(withinDeadline(schools, "", today))).toEqual([
      "Alpha",
      "Bravo",
      "Charlie",
      "Delta",
      "Echo",
    ]);
  });

  it("keeps only deadlines within the window, soonest first", () => {
    expect(names(withinDeadline(schools, "30", today))).toEqual(["Charlie"]);
    expect(names(withinDeadline(schools, "90", today))).toEqual([
      "Charlie",
      "Alpha",
    ]);
    expect(names(withinDeadline(schools, "365", today))).toEqual([
      "Charlie",
      "Alpha",
      "Echo",
    ]);
  });
});
