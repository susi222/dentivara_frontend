import { readFileSync } from "node:fs";
import { parse } from "csv-parse/sync";
import { describe, expect, it } from "vitest";
import { schoolAssessments, writtenTests } from "@/lib/schools/assessments";

const kinds = (text: string) =>
  schoolAssessments(text).map((a) => (a.possible ? `${a.kind}?` : a.kind));

describe("schoolAssessments", () => {
  it.each([
    [
      "Interview and bench skill test; CV and personal statement",
      ["interview", "bench-test"],
    ],
    ["Kira video assessment", ["kira"]],
    [
      "$100 processing fee; Kira Talent video interview, then an invitation-only in-person Candidate Day",
      ["interview", "kira"],
    ],
    [
      "Casper test; $250 application fee; Interview and skills assessment",
      ["interview", "bench-test", "casper"],
    ],
    [
      "About 70 interviewed (MMI, July-September); Possible manikin bench test",
      ["interview", "bench-test?"],
    ],
    [
      "Interview by invitation, including a practical dental exam",
      ["interview", "bench-test"],
    ],
    [
      "At least 2 years of unsupervised practice; $1,500 skills test fee",
      ["bench-test"],
    ],
    [
      "Bench exam / hand skills assessment for interviewees, $300",
      ["interview", "bench-test"],
    ],
    ["Criminal background check; CV", []],
    ["", []],
  ])("%s", (text, expected) => {
    expect(kinds(text)).toEqual(expected);
  });

  it("keeps the school's own words as the source", () => {
    expect(schoolAssessments("CV; Skills test at interview")).toEqual([
      {
        kind: "interview",
        possible: false,
        source: "Skills test at interview",
      },
      {
        kind: "bench-test",
        possible: false,
        source: "Skills test at interview",
      },
    ]);
  });

  it("finds the schools in the dataset that publish these", () => {
    const rows: Record<string, string>[] = parse(
      readFileSync("../dentivara_backend/prisma/data/dental_schools.csv"),
      { columns: true },
    );
    const withKira = rows
      .filter((r) => kinds(r["Other Requirements"]).includes("kira"))
      .map((r) => r["School Name"]);
    expect(withKira).toHaveLength(3);
    const withBench = rows.filter((r) =>
      schoolAssessments(r["Other Requirements"]).some(
        (a) => a.kind === "bench-test",
      ),
    );
    expect(withBench.length).toBeGreaterThanOrEqual(9);
  });
});

describe("interview question types", () => {
  it("use the same ids as the backend's readiness score", async () => {
    const { QUESTION_TYPES } = await import("@/content/interview-prep");
    // The backend accepts and scores only the ids in QUESTION_TYPE_IDS.
    const source = readFileSync(
      "../dentivara_backend/src/interview/types.ts",
      "utf8",
    );
    const list = source.slice(
      source.indexOf("QUESTION_TYPE_IDS = ["),
      source.indexOf("] as const"),
    );
    const backendIds = [...list.matchAll(/"([a-z-]+)"/g)].map((m) => m[1]);
    expect(QUESTION_TYPES.map((t) => t.id)).toEqual(backendIds);
  });
});

describe("writtenTests", () => {
  const tests = (...fields: string[]) =>
    writtenTests(...fields).map((t) => `${t.name}: ${t.status}`);

  it.each([
    [
      ["", "ADAT recommended, not required (priority review); $75 fee"],
      ["ADAT: Recommended"],
    ],
    [
      [
        "",
        "Interview + assessment exam ($250); $175 supplemental fee; ADAT optional",
      ],
      ["ADAT: Optional", "Assessment exam: Format not published"],
    ],
    [["", "$100 processing fee; ADAT not required"], ["ADAT: Not required"]],
    [
      ["DAT required (not waived); NBDE or INBDE report accepted", ""],
      ["DAT: Required"],
    ],
    [["", "Written exam on interview day"], ["Written exam: null"]],
    // Not written tests: board exams, letters "written within 12 months", data.
    [
      [
        "NBDE Part I and II, or INBDE",
        "Letters written within 12 months; data",
      ],
      [],
    ],
  ])("%j", (fields, expected) => {
    expect(tests(...fields)).toEqual(expected);
  });

  it("finds the schools in the dataset that mention one", () => {
    const rows: Record<string, string>[] = parse(
      readFileSync("../dentivara_backend/prisma/data/dental_schools.csv"),
      { columns: true },
    );
    const found = rows
      .map((r) => [
        r["School Name"].split(" ").slice(0, 4).join(" "),
        tests(r["Board Exam"], r["Other Requirements"]).join(", "),
      ])
      .filter(([, t]) => t);
    expect(Object.fromEntries(found)).toEqual({
      "University of Florida College": "DAT: Required",
      "University of Michigan School": "ADAT: Recommended",
      "New York University College": "ADAT: Not required",
      "Meharry Medical College School":
        "ADAT: Optional, Assessment exam: Format not published",
    });
  });
});
