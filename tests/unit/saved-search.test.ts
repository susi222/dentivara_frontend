import { describe, expect, it } from "vitest";
import { matching } from "@/components/schools/saved-list";

const schools = [
  {
    name: "School of Dentistry",
    university: "University of California, Los Angeles",
    city: "Los Angeles",
    state: "CA",
    abbreviations: "UCLA",
  },
  {
    name: "College of Dentistry",
    university: "New York University",
    city: "New York",
    state: "NY",
    abbreviations: "NYU; NYUCD",
  },
];

describe("saved schools search", () => {
  it("matches an abbreviation, ignoring case", () => {
    expect(matching(schools, "ucla").map((s) => s.city)).toEqual([
      "Los Angeles",
    ]);
  });

  it("matches any listed abbreviation, not just the badge one", () => {
    expect(matching(schools, "NYUCD").map((s) => s.state)).toEqual(["NY"]);
  });

  it("still matches names and cities, and returns everything for a blank search", () => {
    expect(matching(schools, "new york")).toHaveLength(1);
    expect(matching(schools, "  ")).toHaveLength(2);
  });
});
