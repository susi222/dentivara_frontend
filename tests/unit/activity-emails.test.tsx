import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { UserActivity } from "@/components/admin/activity-log";

const entry = (id: string, action: string, detail: string) => ({
  id,
  action,
  actorName: null,
  actorEmail: null,
  actorRole: null,
  targetName: "Asha Rao",
  targetEmail: "asha@clinic.co",
  detail,
  ip: null,
  createdAt: "2027-12-18T12:00:00.000Z",
});

describe("plan emails in Activity", () => {
  afterEach(() => vi.restoreAllMocks());

  it("says which email went to whom, and for which plan", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          entries: [
            entry(
              "a1",
              "plan_ending_email_sent",
              "Yearly: ends December 24, 2027",
            ),
            entry("a2", "renewal_reminder_sent", "Pro: renews January 5, 2028"),
          ],
          total: 2,
          page: 1,
          pageSize: 20,
        }),
        { status: 200 },
      ),
    );
    render(<UserActivity userId="u1" />);
    expect(
      await screen.findByText(/“Your plan ends soon” emailed to/),
    ).toHaveTextContent("Asha Rao");
    expect(
      screen.getByText(/“Your plan renews soon” emailed to/),
    ).toHaveTextContent("Asha Rao");
    expect(
      screen.getByText("Yearly: ends December 24, 2027"),
    ).toBeInTheDocument();
  });
});
