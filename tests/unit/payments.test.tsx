import { fireEvent, render, screen, within } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PlanOverview } from "@/components/plans/plan-overview";
import { addToCart, cartTotal } from "@/lib/payments/cart";

// My plan redraws the server-made parts (the plan box in the corner) after a change.
const refresh = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

const freeSummary = {
  plan: "free",
  startedAt: null,
  expiresAt: null,
  purchases: [],
};

/** Answers the page's requests: the plan, the payments switch, checkout and the order. */
function server(
  routes: Record<string, (init?: RequestInit) => unknown>,
  status: Record<string, number> = {},
) {
  return vi
    .spyOn(globalThis, "fetch")
    .mockImplementation(async (input, init) => {
      const url = String(input);
      const path = Object.keys(routes).find((p) => url.startsWith(p));
      if (!path) return new Response("{}", { status: 404 });
      return new Response(JSON.stringify(routes[path](init)), {
        status: status[path] ?? 200,
      });
    });
}

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, "", "/plan");
});
afterEach(() => vi.restoreAllMocks());

describe("the cart", () => {
  it("keeps one plan at a time and no repeats", () => {
    let items = addToCart([], "documents");
    items = addToCart(items, "monthly");
    items = addToCart(items, "pro");
    items = addToCart(items, "documents");
    expect(items).toEqual(["pro", "documents"]);
    expect(cartTotal(items)).toBe(1499_00 + 200_00);
  });
});

describe("paying on the My plan page", () => {
  it("adds a plan and a service to the cart and opens Stripe's page", async () => {
    const assign = vi.fn();
    vi.stubGlobal("location", {
      ...window.location,
      assign,
      search: "",
      pathname: "/plan",
    });
    const fetch = server({
      "/api/plan": () => freeSummary,
      "/api/payments/config": () => ({ enabled: true, testMode: true }),
      "/api/payments/checkout": () => ({
        orderId: "ord1",
        url: "https://checkout.stripe.com/c/pay/cs_1",
      }),
    });
    render(<PlanOverview />);

    fireEvent.click(
      await screen.findByRole("button", { name: "Add Pro plan to cart" }),
    );
    fireEvent.click(
      screen.getByRole("button", {
        name: "Add Mock interview and review (90 min) to cart",
      }),
    );

    const cart = screen.getByRole("region", { name: "Your cart" });
    expect(within(cart).getByText("Pro plan")).toBeInTheDocument();
    expect(within(cart).getByText("$1,699")).toBeInTheDocument();
    expect(within(cart).getByText(/Test mode/)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Go to cart (2) · $1,699" }),
    ).toBeInTheDocument();

    fireEvent.click(within(cart).getByRole("button", { name: "Pay $1,699" }));
    await vi.waitFor(() =>
      expect(assign).toHaveBeenCalledWith(
        "https://checkout.stripe.com/c/pay/cs_1",
      ),
    );
    const checkout = fetch.mock.calls.find(
      ([url]) => String(url) === "/api/payments/checkout",
    )!;
    // Pro doesn't renew unless the box is ticked.
    expect(JSON.parse(String(checkout[1]!.body))).toEqual({
      items: ["pro", "mock_interview"],
      renew: false,
    });
    vi.unstubAllGlobals();
  });

  it("adds with one click and keeps it there when pressed again", async () => {
    server({
      "/api/plan": () => freeSummary,
      "/api/payments/config": () => ({ enabled: true, testMode: true }),
    });
    render(<PlanOverview />);
    fireEvent.click(
      await screen.findByRole("button", { name: "Add Pro plan to cart" }),
    );
    // A second press (a double click, a slow page) shows the cart, not "Add to cart" again.
    const inCart = screen.getByRole("button", {
      name: "Pro plan is in the cart. Go to cart",
    });
    fireEvent.click(inCart);
    expect(inCart).toHaveTextContent("In cart");
    const cart = screen.getByRole("region", { name: "Your cart" });
    expect(within(cart).getByText("Pro plan")).toBeInTheDocument();
    expect(document.activeElement).toBe(document.getElementById("cart"));
  });

  it("shows the server's reason when checkout is refused", async () => {
    server(
      {
        "/api/plan": () => freeSummary,
        "/api/payments/config": () => ({ enabled: true, testMode: true }),
        "/api/payments/checkout": () => ({
          error: "Choose one plan at a time.",
        }),
      },
      { "/api/payments/checkout": 400 },
    );
    render(<PlanOverview />);
    fireEvent.click(
      await screen.findByRole("button", {
        name: "Add Documents prep and review to cart",
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Pay $200" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Choose one plan at a time.",
    );
  });

  it("keeps the email way when online payment is off", async () => {
    server({
      "/api/plan": () => freeSummary,
      "/api/payments/config": () => ({ enabled: false, testMode: true }),
    });
    render(<PlanOverview />);
    expect(
      await screen.findByRole("link", { name: "Contact us to get Pro" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /to cart/ }),
    ).not.toBeInTheDocument();
  });

  it("confirms the payment after Stripe sends the browser back", async () => {
    window.history.replaceState(null, "", "/plan?order=cmorder000001&paid=1");
    localStorage.setItem("dentivara-cart", JSON.stringify(["pro"]));
    server({
      "/api/plan": () => freeSummary,
      "/api/payments/config": () => ({ enabled: true, testMode: true }),
      "/api/payments/orders/cmorder000001": () => ({
        id: "cmorder000001",
        status: "paid",
        totalCents: 1499_00,
        testMode: true,
        items: [{ item: "pro", name: "Pro" }],
      }),
    });
    // StrictMode runs the page's effects twice, as development does.
    render(
      <StrictMode>
        <PlanOverview />
      </StrictMode>,
    );
    const banner = (await screen.findByText(/Payment received/)).closest(
      "[role=status]",
    );
    expect(banner).toHaveTextContent(
      "Payment received: $1,499. Added to your account: Pro. (Test payment: no real money was taken.)",
    );
    // The cart is emptied and the address cleaned.
    expect(localStorage.getItem("dentivara-cart")).toBeNull();
    expect(window.location.search).toBe("");
  });

  it("takes a plan out of the cart once a paid plan is running", async () => {
    localStorage.setItem(
      "dentivara-cart",
      JSON.stringify(["yearly", "documents"]),
    );
    server({
      "/api/plan": () => ({ ...freeSummary, plan: "yearly" }),
      "/api/payments/config": () => ({ enabled: true, testMode: true }),
    });
    render(<PlanOverview />);
    const cart = await screen.findByRole("region", { name: "Your cart" });
    await vi.waitFor(() =>
      expect(within(cart).queryByText("Yearly plan")).not.toBeInTheDocument(),
    );
    expect(within(cart).getByText("Documents prep and review")).toBeVisible();
    expect(JSON.parse(localStorage.getItem("dentivara-cart")!)).toEqual([
      "documents",
    ]);
  });

  it("says nothing was charged when the payment was cancelled", async () => {
    window.history.replaceState(
      null,
      "",
      "/plan?order=cmorder000001&cancelled=1",
    );
    server({
      "/api/plan": () => freeSummary,
      "/api/payments/config": () => ({ enabled: true, testMode: true }),
    });
    render(<PlanOverview />);
    expect(
      await screen.findByText(/Payment cancelled. Nothing was charged/),
    ).toBeInTheDocument();
  });
});

describe("automatic renewal", () => {
  const onMonthly = (renews: boolean, paymentFailed = false) => ({
    plan: "monthly",
    startedAt: "2026-12-25T10:00:00.000Z",
    expiresAt: "2027-01-24T23:59:59.999Z",
    renewal: {
      renews,
      paymentFailed,
      nextStartsOn: "2027-01-25T00:00:00.000Z",
      priceCents: 20_00,
    },
    purchases: [],
  });

  it("leaves renewal unticked for Monthly in the cart (QA bug 36), and sends the choice", async () => {
    const fetch = server({
      "/api/plan": () => freeSummary,
      "/api/payments/config": () => ({ enabled: true, testMode: true }),
      "/api/payments/checkout": () => ({ error: "stop here" }),
    });
    render(<PlanOverview />);
    fireEvent.click(await screen.findByRole("radio", { name: /Monthly/ }));
    fireEvent.click(
      await screen.findByRole("button", { name: "Add Monthly plan to cart" }),
    );
    const box = screen.getByRole("checkbox", { name: /Renew automatically/ });
    expect(box).not.toBeChecked();
    expect(box).toHaveAccessibleName(/every month \(\$20\)/);
    fireEvent.click(box);
    fireEvent.click(screen.getByRole("button", { name: "Pay $20" }));
    await vi.waitFor(() =>
      expect(
        fetch.mock.calls.some(
          ([url]) => String(url) === "/api/payments/checkout",
        ),
      ).toBe(true),
    );
    const checkout = fetch.mock.calls.find(
      ([url]) => String(url) === "/api/payments/checkout",
    )!;
    expect(JSON.parse(String(checkout[1]!.body))).toEqual({
      items: ["monthly"],
      renew: true,
    });
  });

  it("shows the plan's last day and the next payment, and switches renewal off", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    let renews = true;
    const fetch = server({
      "/api/plan": () => onMonthly(renews),
      "/api/payments/config": () => ({ enabled: true, testMode: true }),
      "/api/payments/renewal": () => {
        renews = false;
        return { renews: false };
      },
    });
    render(<PlanOverview />);
    // Dec 25 to Jan 24: a month runs to the day before the same date.
    expect(await screen.findByText("Jan 24, 2027")).toBeInTheDocument();
    expect(screen.getByText("Auto-renew is on")).toBeInTheDocument();
    expect(
      screen.getByText(/The next \$20 payment is on Jan 25, 2027/),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Turn off auto-renew" }),
    );
    expect(await screen.findByText("Auto-renew is off")).toBeInTheDocument();
    expect(
      screen.getByText(/ends at the end of Jan 24, 2027 and won't renew/),
    ).toBeInTheDocument();
    const call = fetch.mock.calls.find(
      ([url]) => String(url) === "/api/payments/renewal",
    )!;
    expect(JSON.parse(String(call[1]!.body))).toEqual({ renew: false });
  });

  it("opens Stripe's page to save a card when switching renewal on", async () => {
    const assign = vi.fn();
    vi.stubGlobal("location", {
      ...window.location,
      assign,
      search: "",
      pathname: "/plan",
    });
    server({
      "/api/plan": () => onMonthly(false),
      "/api/payments/config": () => ({ enabled: true, testMode: true }),
      "/api/payments/renewal": () => ({
        url: "https://checkout.stripe.com/c/setup/cs_1",
      }),
    });
    render(<PlanOverview />);
    fireEvent.click(
      await screen.findByRole("button", { name: "Turn on auto-renew" }),
    );
    await vi.waitFor(() =>
      expect(assign).toHaveBeenCalledWith(
        "https://checkout.stripe.com/c/setup/cs_1",
      ),
    );
    vi.unstubAllGlobals();
  });

  it("warns when a renewal payment failed", async () => {
    server({
      "/api/plan": () => onMonthly(true, true),
      "/api/payments/config": () => ({ enabled: true, testMode: true }),
    });
    render(<PlanOverview />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Your last renewal payment didn't go through",
    );
  });

  it("confirms after the card is saved", async () => {
    window.history.replaceState(null, "", "/plan?renewal=on");
    server({
      "/api/plan": () => onMonthly(true),
      "/api/payments/config": () => ({ enabled: true, testMode: true }),
    });
    render(<PlanOverview />);
    expect(await screen.findByText(/Auto-renew is on\./)).toBeInTheDocument();
    expect(window.location.search).toBe("");
  });
});

describe("cancelling and upgrading", () => {
  const onYearly = {
    plan: "yearly",
    startedAt: "2026-10-20T09:00:00.000Z",
    expiresAt: "2027-10-19T23:59:59.999Z",
    renewal: {
      renews: false,
      paymentFailed: false,
      nextStartsOn: "2027-10-20T00:00:00.000Z",
      priceCents: 200_00,
    },
    cancel: {
      refundCents: 140_00,
      monthsCharged: 3,
      fullRefund: false,
      endsAt: "2027-01-19T23:59:59.999Z",
      offline: false,
    },
    cancelled: false,
    upgrades: [
      { plan: "pro", creditCents: 120_00, priceCents: 1379_00 },
      { plan: "premium", creditCents: 120_00, priceCents: 2679_00 },
    ],
    purchases: [],
  };

  it("shows the exact refund and end date, then cancels with that amount", async () => {
    const fetch = server({
      "/api/plan": () => onYearly,
      "/api/payments/config": () => ({ enabled: true, testMode: true }),
      "/api/payments/cancel": () => ({
        plan: "yearly",
        refundCents: 140_00,
        refundStatus: "succeeded",
        endsAt: "2027-01-19T23:59:59.999Z",
        fullRefund: false,
      }),
    });
    render(<PlanOverview />);
    fireEvent.click(
      await screen.findByRole("button", { name: "Cancel my plan" }),
    );
    const panel = screen.getByRole("group", {
      name: /Cancel your Yearly plan/,
    });
    expect(within(panel).getByText("$140")).toBeInTheDocument();
    expect(within(panel).getByText("Jan 19, 2027")).toBeInTheDocument();
    fireEvent.click(within(panel).getByRole("button", { name: /Yes, cancel/ }));
    expect(
      await screen.findByText(/\$140 is on its way back to how you paid/),
    ).toBeInTheDocument();
    // The plan box in the corner is redrawn at once, not on the next page.
    expect(refresh).toHaveBeenCalled();
    const call = fetch.mock.calls.find(
      ([url]) => String(url) === "/api/payments/cancel",
    )!;
    expect(JSON.parse(String(call[1]!.body))).toEqual({
      expectedRefundCents: 140_00,
    });
  });

  it("offers only upgrades, at the price after the credit", async () => {
    const fetch = server({
      "/api/plan": () => onYearly,
      "/api/payments/config": () => ({ enabled: true, testMode: true }),
      "/api/payments/checkout": () => ({ error: "stop here" }),
    });
    render(<PlanOverview />);
    expect(
      await screen.findByRole("button", { name: "Add Pro plan to cart" }),
    ).toHaveTextContent("Upgrade");
    // No way to buy Monthly from Yearly (no downgrades).
    expect(
      screen.queryByRole("button", { name: "Add Monthly plan to cart" }),
    ).not.toBeInTheDocument();
    expect(screen.getAllByText(/\$120 off for your Yearly plan/)).toHaveLength(
      2,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Add Pro plan to cart" }),
    );
    const cart = await screen.findByRole("region", { name: "Your cart" });
    expect(
      within(cart).getByText(/Upgrade from Yearly: \$120 credit/),
    ).toBeInTheDocument();
    fireEvent.click(within(cart).getByRole("button", { name: "Pay $1,379" }));
    await vi.waitFor(() =>
      expect(
        fetch.mock.calls.some(
          ([url]) => String(url) === "/api/payments/checkout",
        ),
      ).toBe(true),
    );
  });

  it("says when a plan is cancelled, with no renewal switch", async () => {
    server({
      "/api/plan": () => ({
        ...onYearly,
        expiresAt: "2027-01-19T23:59:59.999Z",
        cancel: null,
        cancelled: true,
        upgrades: [],
      }),
      "/api/payments/config": () => ({ enabled: true, testMode: true }),
    });
    render(<PlanOverview />);
    expect(await screen.findByText(/Cancelled\./)).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /auto-renew/ }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Cancel my plan" }),
    ).not.toBeInTheDocument();
  });
});

describe("the optional emails choice", () => {
  it("loads the choice and saves a change", async () => {
    const { EmailChoice } = await import("@/components/profile/email-choice");
    const fetch = server({
      "/api/account/emails": (init) =>
        init?.method === "PUT"
          ? JSON.parse(String(init.body))
          : { marketingEmails: false },
    });
    render(<EmailChoice />);
    const box = await screen.findByRole("checkbox", {
      name: "Send me tips and updates by email",
    });
    await vi.waitFor(() => expect(box).not.toBeDisabled());
    expect(box).not.toBeChecked();
    fireEvent.click(box);
    await vi.waitFor(() => expect(box).toBeChecked());
    const put = fetch.mock.calls.find(([, init]) => init?.method === "PUT")!;
    expect(JSON.parse(String(put[1]!.body))).toEqual({ marketingEmails: true });
  });
});
