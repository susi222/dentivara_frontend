import { describe, expect, it } from "vitest";
import { readinessStatus } from "@/components/readiness/readiness-badge";

describe("readinessStatus", () => {
  it("names each stage of preparation", () => {
    expect(readinessStatus(0)).toBe("Not started");
    expect(readinessStatus(15)).toBe("Getting started");
    expect(readinessStatus(30)).toBe("In progress");
    expect(readinessStatus(59)).toBe("In progress");
    expect(readinessStatus(60)).toBe("Almost ready");
    expect(readinessStatus(99)).toBe("Almost ready");
    expect(readinessStatus(100)).toBe("Ready to apply");
  });
});
