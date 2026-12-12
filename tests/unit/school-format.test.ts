import { readFileSync } from "node:fs";
import { parse } from "csv-parse/sync";
import { describe, expect, it } from "vitest";
import {
  firstPart,
  idpDetails,
  idpStatus,
  initials,
  isUnavailable,
  parseTuition,
  splitList,
  tuitionHeadline,
  unavailableParts,
} from "@/lib/schools/format";

const datasetRows = (): Record<string, string>[] =>
  // The dataset lives with the backend; these checks make sure the UI understands it.
  parse(readFileSync("../dentivara_backend/prisma/data/dental_schools.csv"), {
    columns: true,
  });

describe("idpStatus", () => {
  it.each([
    ["Yes - International Dentist Pathway (IDP), 3 years", "yes"],
    ["No - the school states it has no advanced standing program", "no"],
    ["Unclear - program paused for 2026", "unclear"],
    ["Not found on official site", "unknown"],
    [
      "Not found on official site (enrollment limited to NC residents)",
      "unknown",
    ],
  ])("%s -> %s", (text, expected) => {
    expect(idpStatus(text)).toBe(expected);
  });

  it("recognises every value in the dataset", () => {
    const rows = datasetRows();
    const statuses = rows.map((r) =>
      idpStatus(r["International Dentist Program"]),
    );
    // The dataset was cleared on November 20, 2026 to be collected again, so it may be empty.
    // Anything that is not Yes/No/Unclear must be an explicit "Not found" value.
    rows
      .filter((_, i) => statuses[i] === "unknown")
      .forEach((r) =>
        expect(isUnavailable(r["International Dentist Program"])).toBe(true),
      );
  });
});

describe("parseTuition", () => {
  it("splits period, basis and amounts", () => {
    expect(
      parseTuition(
        "2026-27 | Per semester (Year 1) | In-state $13,099 | Out-of-state $27,903",
      ),
    ).toEqual({
      period: "2026-27",
      basis: "Per semester (Year 1)",
      amounts: ["In-state $13,099", "Out-of-state $27,903"],
    });
  });

  it("returns null for values without the structured format", () => {
    expect(parseTuition("Not found on official site")).toBeNull();
  });
});

describe("splitList", () => {
  it("splits on semicolons outside parentheses", () => {
    expect(splitList("DAT; 3 letters (2 science; 1 other); $85 fee")).toEqual([
      "DAT",
      "3 letters (2 science; 1 other)",
      "$85 fee",
    ]);
  });
});

describe("idpDetails", () => {
  it("strips the status prefix", () => {
    expect(idpDetails("Yes - PPID, 2 years")).toBe("PPID, 2 years");
  });

  it("keeps text without a prefix", () => {
    expect(idpDetails("Not found on official site")).toBe(
      "Not found on official site",
    );
  });
});

describe("unpublished values", () => {
  it.each([
    "Not published",
    "Not published; Flat-rate fee for the whole program",
    "Not found on official site",
    "",
  ])("%j is unavailable", (text) => {
    expect(isUnavailable(text)).toBe(true);
  });

  it("does not treat published values as unavailable", () => {
    expect(isUnavailable("30 months; Starts in January")).toBe(false);
    expect(isUnavailable("Not confirmed; Contact the school")).toBe(false);
  });

  it("separates the note and the published details", () => {
    expect(
      unavailableParts(
        "Not published for the international dentist program; Regular DDS 2026-27: $86,490",
      ),
    ).toEqual({
      note: "for the international dentist program",
      details: ["Regular DDS 2026-27: $86,490"],
    });
    expect(unavailableParts("Not published")).toEqual({
      note: "",
      details: [],
    });
  });
});

describe("dataset wording", () => {
  const detailColumns = [
    "Program Duration",
    "Tuition Fees",
    "Application Deadline",
    "Board Exam",
    "TOEFL Minimum",
    "Letters of Recommendation",
    "Credential Evaluation",
    "Who Can Apply",
    "Other Requirements",
  ];

  it("gives every school a short program length for its card", () => {
    for (const row of datasetRows()) {
      const short = firstPart(row["Program Duration"]);
      expect(short.length, row["School Name"]).toBeGreaterThan(0);
      expect(short.length, row["School Name"]).toBeLessThanOrEqual(45);
    }
  });

  it("starts every part with a capital letter or a number", () => {
    for (const row of datasetRows()) {
      for (const column of detailColumns) {
        for (const part of splitList(row[column])) {
          expect(part, `${row["School Name"]} / ${column}`).toMatch(
            /^([A-Z0-9$-]|iBT)/,
          );
        }
      }
    }
  });

  it("contains no research notes", () => {
    for (const row of datasetRows()) {
      const text = Object.values(row).join(" ");
      expect(text, row["School Name"]).not.toMatch(
        /claude|chrome|screenshot|browser|Source:|check:/i,
      );
    }
  });
});

describe("tuitionHeadline", () => {
  it("takes the first amount and its short note", () => {
    expect(
      tuitionHeadline(
        "2026-27 tuition; $48,634 for the non-degree semester; $97,266 per year",
      ),
    ).toEqual({ amount: "$48,634", note: "for the non-degree semester" });
    expect(
      tuitionHeadline(
        "2026-27 IDS tuition; $135,700 per year (2 years); Plus fees",
      ),
    ).toEqual({ amount: "$135,700", note: "per year" });
  });

  it("returns null when tuition is not published", () => {
    expect(tuitionHeadline("Not published")).toBeNull();
    expect(
      tuitionHeadline(
        "Not published for the international dentist program; Regular DDS: $86,490",
      ),
    ).toBeNull();
    expect(tuitionHeadline("")).toBeNull();
  });

  it("finds an amount for every school that publishes tuition", () => {
    for (const row of datasetRows()) {
      if (isUnavailable(row["Tuition Fees"])) continue;
      expect(
        tuitionHeadline(row["Tuition Fees"]),
        row["School Name"],
      ).not.toBeNull();
    }
  });
});

describe("initials", () => {
  it("abbreviates university names for the school badge", () => {
    expect(initials("Boston University")).toBe("BU");
    expect(initials("University of California, Los Angeles")).toBe("UCLA");
    expect(initials("A.T. Still University")).toBe("ATSU");
    expect(initials("The Ohio State University")).toBe("OSU");
    expect(initials("UT Health San Antonio")).toBe("UTHS");
    expect(initials("University at Buffalo (SUNY)")).toBe("UB");
  });

  it("gives every school in the dataset a badge", () => {
    for (const row of datasetRows()) {
      expect(initials(row["University"]), row["University"]).toMatch(
        /^[A-Z]{1,4}$/,
      );
    }
  });
});
