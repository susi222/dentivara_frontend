import { describe, expect, it } from "vitest";
import { anonymiseUrl } from "@/components/analytics/site-analytics";

describe("anonymiseUrl", () => {
  it("drops search text, notices and hashes", () => {
    expect(
      anonymiseUrl("https://dentivara.app/schools?q=ucla&state=CA#map"),
    ).toBe("https://dentivara.app/schools");
    expect(anonymiseUrl("https://dentivara.app/login?reset=1")).toBe(
      "https://dentivara.app/login",
    );
  });

  it("hides user IDs in admin addresses", () => {
    expect(anonymiseUrl("https://dentivara.app/admin/users/cmabc123")).toBe(
      "https://dentivara.app/admin/users/[id]",
    );
    expect(
      anonymiseUrl("https://dentivara.app/admin/users/cmabc123/activity"),
    ).toBe("https://dentivara.app/admin/users/[id]/activity");
  });

  it("keeps public school addresses as they are", () => {
    expect(anonymiseUrl("https://dentivara.app/schools/ucla")).toBe(
      "https://dentivara.app/schools/ucla",
    );
  });
});
