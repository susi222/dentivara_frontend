import { describe, expect, it } from "vitest";
import { timeAgo } from "@/components/admin/format";

describe("timeAgo (admin Last active)", () => {
  const now = new Date("2026-11-30T12:00:00Z");
  const ago = (ms: number) => new Date(now.getTime() - ms).toISOString();
  const MIN = 60_000;

  it.each([
    [null, "Never"],
    [ago(20_000), "Just now"],
    [ago(1 * MIN), "1 minute ago"],
    [ago(45 * MIN), "45 minutes ago"],
    [ago(60 * MIN), "1 hour ago"],
    [ago(5 * 60 * MIN), "5 hours ago"],
    [ago(30 * 60 * MIN), "Yesterday"],
    [ago(4 * 24 * 60 * MIN), "4 days ago"],
    [ago(45 * 24 * 60 * MIN), "Oct 16, 2026"],
  ])("%s -> %s", (iso, expected) => {
    expect(timeAgo(iso, now)).toBe(expected);
  });
});
