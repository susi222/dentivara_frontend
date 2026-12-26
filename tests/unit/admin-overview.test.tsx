import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AdminOverview } from "@/components/admin/admin-overview";

afterEach(() => vi.restoreAllMocks());

const stats = {
  applicants: 165,
  newThisWeek: 12,
  signedInToday: 4,
  applying: 30,
  averageReadiness: 41,
  plans: { free: 25, monthly: 100, yearly: 20, pro: 10, premium: 10 },
  endingSoon: 6,
  services: {
    interview_prep: 14,
    mock_interview: 22,
    bench_prep: 9,
    documents: 11,
    caapid_filing: 6,
  },
};

const unsubscribes = {
  total: 7,
  last30Days: 3,
  reasons: {
    too_many: 4,
    not_relevant: 1,
    not_asked: 0,
    done_applying: 1,
    other: 0,
    none: 1,
  },
  latest: [
    {
      id: "un1",
      createdAt: "2027-01-09T10:00:00.000Z",
      source: "email_link",
      reason: "too_many",
      note: "Weekly is plenty",
      user: { id: "u1", name: "Asha Rao" },
    },
    {
      id: "un2",
      createdAt: "2027-01-08T10:00:00.000Z",
      source: "profile",
      reason: null,
      note: null,
      user: null,
    },
  ],
};

/** Answers each overview request with its own figures. */
function respond() {
  vi.spyOn(globalThis, "fetch").mockImplementation(async (input) =>
    String(input).includes("/unsubscribes")
      ? new Response(JSON.stringify(unsubscribes), { status: 200 })
      : new Response(JSON.stringify(stats), { status: 200 }),
  );
}

describe("Super admin overview", () => {
  it("shows the counts by plan and by single service, with no money figures", async () => {
    respond();
    render(<AdminOverview />);

    const byPlan = await screen.findByRole("region", {
      name: "Applicants by plan",
    });
    const monthly = within(byPlan).getByRole("link", { name: /Monthly/ });
    expect(monthly).toHaveTextContent("100");
    expect(monthly).toHaveAttribute("href", "/admin?plan=monthly");

    const services = screen.getByRole("region", {
      name: "Single services bought",
    });
    expect(
      within(services).getByText("Mock interview").parentElement,
    ).toHaveTextContent("22");

    const tiles = screen.getByRole("list", { name: "Overview" });
    expect(within(tiles).getByText("140")).toBeInTheDocument(); // paid: 100 + 20 + 10 + 10
    expect(within(tiles).getByText("62")).toBeInTheDocument(); // services bought
    expect(within(tiles).getByText("6")).toBeInTheDocument(); // ending soon
    expect(document.body).not.toHaveTextContent("$");
  });

  it("says so when the figures can't load", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("{}", { status: 404 }),
    );
    render(<AdminOverview />);
    expect(await screen.findByRole("alert")).toHaveTextContent("couldn't load");
  });

  it("shows why people unsubscribed, with the latest notes", async () => {
    respond();
    render(<AdminOverview />);
    const why = await screen.findByRole("region", {
      name: "Why people unsubscribed",
    });
    expect(why).toHaveTextContent("7 in all, 3 in the last 30 days");
    expect(
      within(why).getByText("Too many emails").parentElement,
    ).toHaveTextContent("4");
    const latest = screen.getByRole("region", { name: "Latest unsubscribes" });
    expect(
      within(latest).getByRole("link", { name: "Asha Rao" }),
    ).toHaveAttribute("href", "/admin/users/u1");
    expect(latest).toHaveTextContent("“Weekly is plenty”");
    expect(latest).toHaveTextContent("Deleted account · Didn't say");
    expect(latest).toHaveTextContent("Jan 9, 2027 · Email link");
  });
});
