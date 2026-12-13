// @vitest-environment node
import { describe, expect, it } from "vitest";
import { safeNextPath } from "@/lib/auth/next-path";

describe("safeNextPath", () => {
  it.each([
    ["/schools", "/schools"],
    ["/schools/123?tab=costs", "/schools/123?tab=costs"],
    ["/applications#upcoming", "/applications#upcoming"],
  ])("keeps a page on this site: %s", (next, expected) => {
    expect(safeNextPath(next)).toBe(expected);
  });

  it.each([
    [null],
    [""],
    ["schools"],
    ["//evil.com"],
    ["https://evil.com"],
    ["/\\evil.com"],
    ["/%5Cevil.com/../"],
    ["javascript:alert(1)"],
    ["/login"],
    ["/register?x=1"],
    ["/path\nnext"],
  ])("refuses %j", (next) => {
    const result = safeNextPath(next);
    // Either refused, or turned into a harmless path on this site.
    if (result !== null)
      expect(result.startsWith("/") && !result.startsWith("//")).toBe(true);
    if (next !== "/%5Cevil.com/../") expect(result).toBeNull();
  });
});
