import { act, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PlanBadge } from "@/components/plans/plan-badge";
import {
  FreeReadinessNote,
  freeMaximum,
} from "@/components/plans/free-readiness-note";
import { PurchaseHistory } from "@/components/plans/purchase-history";
import { setFreeLimits } from "@/components/plans/use-plan";
import {
  UpgradePrompt,
  upgradeNeeded,
} from "@/components/plans/upgrade-prompt";
import { SchoolCard } from "@/components/schools/school-card";
import { formatPrice, GRANTABLE, PLAN_CARDS } from "@/content/plans";

vi.mock("@/components/schools/saved-schools", () => ({
  useSavedSchools: () => ({
    status: "ready",
    schools: [],
    isSaved: () => false,
    isBusy: () => false,
    toggle: vi.fn(),
    retry: vi.fn(),
  }),
}));

// jsdom has no <dialog> methods.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.setAttribute("open", "");
};
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.removeAttribute("open");
};

describe("plans", () => {
  it("shows prices the way people write them", () => {
    expect(formatPrice(149900)).toBe("$1,499");
    expect(formatPrice(2000)).toBe("$20");
    expect(formatPrice(1999)).toBe("$19.99");
  });

  it("offers the manager's four plan cards and every item to the super admin", () => {
    expect(PLAN_CARDS.map((p) => p.price)).toEqual([
      "$0",
      "$20",
      "$1,499",
      "$2,799",
    ]);
    expect(GRANTABLE.map((g) => g.id)).toEqual([
      "monthly",
      "yearly",
      "pro",
      "premium",
      "interview_prep",
      "mock_interview",
      "bench_prep",
      "documents",
      "caapid_filing",
    ]);
  });

  it("opens the upgrade dialog with the server's message on a 402 only", async () => {
    render(<UpgradePrompt />);
    expect(await upgradeNeeded(new Response(null, { status: 500 }))).toBe(
      false,
    );
    let handled = false;
    await act(async () => {
      handled = await upgradeNeeded(
        new Response(
          JSON.stringify({
            error: "The Free plan can save up to 2 schools.",
            code: "upgrade_required",
          }),
          { status: 402 },
        ),
      );
    });
    expect(handled).toBe(true);
    expect(
      screen.getByText("The Free plan can save up to 2 schools."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See plans" })).toHaveAttribute(
      "href",
      "/plan",
    );
  });

  it("shows a locked school's name and place, with Upgrade instead of its facts", () => {
    render(
      <ul>
        <SchoolCard
          school={{
            slug: "z-school",
            name: "Zed School of Dentistry",
            university: "Zed University",
            city: "Zed City",
            state: "Texas",
            programType: "DDS",
            programDuration: "",
            tuitionFees: "",
            internationalDentistProgram: "",
            programName: "",
            acceptsInternational: "",
            deadlineDate: "",
            classStart: "",
            abbreviations: "",
            locked: true,
          }}
          compare={{ selected: false, selectionFull: false, onToggle: vi.fn() }}
        />
      </ul>,
    );
    expect(screen.getByText("Zed School of Dentistry")).toBeInTheDocument();
    expect(screen.getByText("Paid plans")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Upgrade" })).toHaveAttribute(
      "href",
      "/plan",
    );
    expect(screen.queryByText("Not published")).not.toBeInTheDocument();
  });

  it("lists purchases with their price, dates and status", () => {
    render(
      <PurchaseHistory
        purchases={[
          {
            id: "p1",
            item: "pro",
            name: "Pro",
            kind: "plan",
            priceCents: 149900,
            startsAt: "2026-12-21T10:00:00.000Z",
            expiresAt: "2027-12-21T10:00:00.000Z",
            endedAt: null,
            createdAt: "2026-12-21T10:00:00.000Z",
            status: "active",
          },
        ]}
      />,
    );
    expect(screen.getByText("Pro plan")).toBeInTheDocument();
    expect(screen.getByText("$1,499")).toBeInTheDocument();
    expect(screen.getByText("Active")).toBeInTheDocument();
    expect(screen.getByText(/Ends Dec 21, 2027/)).toBeInTheDocument();
  });
});

describe("the Free plan's readiness note", () => {
  const toSteps = (rows: [string, number][]) =>
    rows.map(([key, weight]) => ({
      key: key as string,
      label: key as string,
      group: "preparation" as const,
      weight: weight as number,
      earned: 0,
      state: "todo" as const,
      note: null,
    }));
  // Overall readiness, out of 100.
  const steps = toSteps([
    ["accounts", 10],
    ["board", 30],
    ["toefl", 15],
    ["credential", 15],
    ["documents", 20],
    ["caapid", 10],
  ]);

  it("says how far Free can go: accounts, board and a quarter of the CAAPID check (43%)", () => {
    setFreeLimits(true);
    render(<FreeReadinessNote steps={steps} />);
    expect(
      screen.getByText(/On the Free plan your readiness can reach 43%/),
    ).toHaveTextContent("the other 57%");
    expect(screen.getByRole("link", { name: "Upgrade" })).toHaveAttribute(
      "href",
      "/plan",
    );
  });

  it("works out a school's maximum (requirements 60 + application 40)", () => {
    act(() => setFreeLimits(true));
    const school = toSteps([
      ["accounts", 6],
      ["board", 18],
      ["toefl", 9],
      ["credential", 9],
      ["documents", 12],
      ["caapid", 6],
      ["submitted", 10],
      ["invited", 5],
      ["interviewPrep", 4],
      ["mockInterview", 4],
      ["benchPrep", 4],
      ["benchMock", 4],
      ["interviewAttended", 9],
    ]);
    expect(freeMaximum(school)).toBe(66); // 6 + 18 + 1.5 + 40
    render(<FreeReadinessNote steps={school} scope="school" />);
    expect(
      screen.getByText(/a school's readiness can reach about 66%/),
    ).toBeInTheDocument();
  });

  it("says the score keeps what was filled in on a paid plan, after moving to Free", () => {
    act(() => setFreeLimits(true));
    const kept = steps.map((step) =>
      step.key === "toefl" ? { ...step, earned: step.weight } : step,
    );
    render(<FreeReadinessNote steps={kept} />);
    expect(
      screen.getByText(/Your readiness still counts the TOEFL/),
    ).toHaveTextContent("clear them on My Requirements");
    expect(screen.queryByText(/can reach/)).not.toBeInTheDocument();
  });

  it("is not shown on a paid plan", () => {
    act(() => setFreeLimits(false));
    const { container } = render(<FreeReadinessNote steps={steps} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("PlanBadge", () => {
  it("shows the Free plan with an Upgrade link to My plan", () => {
    render(<PlanBadge plan="free" />);
    const link = screen.getByRole("link", {
      name: "Current plan: Free. See plans and upgrade",
    });
    expect(link).toHaveAttribute("href", "/plan");
    expect(link).toHaveTextContent("Current planFreeUpgrade");
  });

  it("shows a paid plan by name", () => {
    render(<PlanBadge plan="premium" />);
    expect(
      screen.getByRole("link", {
        name: "Current plan: Premium. See My plan",
      }),
    ).toHaveTextContent("Current planPremium");
  });

  it("shows only the name when compact", () => {
    render(<PlanBadge plan="pro" compact />);
    expect(screen.getByRole("link")).toHaveTextContent(/^Pro$/);
  });
});
