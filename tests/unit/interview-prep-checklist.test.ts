import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { QUESTION_TYPES } from "@/content/interview-prep";
import { QUESTION_TYPE_ITEMS } from "@/content/interview-prep-checklist";

// QA plans report (Dec 2026), PL-08: the paid practice questions were sent to every browser,
// because the checklist imported them just for the six names.
describe("the Interview Prep checklist", () => {
  it("has the same question types, in the same order, as the practice material", () => {
    expect(QUESTION_TYPE_ITEMS).toEqual(
      QUESTION_TYPES.map(({ id, name }) => ({ id, name })),
    );
  });

  it("doesn't import the paid practice material", () => {
    for (const file of [
      "src/components/interview-prep/interview-checklist.tsx",
      "src/components/interview-prep/use-interview-readiness.ts",
    ]) {
      expect(readFileSync(file, "utf8")).not.toMatch(
        /from "@\/content\/interview-prep"/,
      );
    }
  });
});
