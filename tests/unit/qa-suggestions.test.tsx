// QA bug list suggestions: "Clear cart" (bug 4), the latest 3 purchases then "Show all"
// (bug 10), and "Saving…" on the Save button while the server saves (bug 22).
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Cart } from "@/components/plans/cart";
import {
  PurchaseHistory,
  SHOWN_AT_FIRST,
} from "@/components/plans/purchase-history";
import type { Purchase } from "@/content/plans";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Clear cart", () => {
  const cart = (items: ("pro" | "mock_interview" | "documents")[]) => {
    const onClear = vi.fn();
    render(
      <Cart
        items={items}
        testMode={false}
        renew={false}
        onRenewChange={vi.fn()}
        onRemove={vi.fn()}
        onClear={onClear}
      />,
    );
    return onClear;
  };

  it("empties the cart after the user confirms", () => {
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
    const onClear = cart(["pro", "mock_interview"]);
    fireEvent.click(screen.getByRole("button", { name: "Clear cart" }));
    expect(confirm).toHaveBeenCalledWith(
      "Remove all 2 items from your cart? Nothing has been paid for them.",
    );
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it("keeps the cart when the user says no", () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);
    const onClear = cart(["pro", "mock_interview"]);
    fireEvent.click(screen.getByRole("button", { name: "Clear cart" }));
    expect(onClear).not.toHaveBeenCalled();
  });

  it("says when Pro already includes a service in the cart", () => {
    render(
      <Cart
        items={["pro", "mock_interview"]}
        testMode={false}
        renew={false}
        onRenewChange={vi.fn()}
        onRemove={vi.fn()}
        onClear={vi.fn()}
        includedIn="Pro"
      />,
    );
    expect(
      screen.getByText(
        "Pro already includes 2 mock interviews. Add this only if you want an extra session.",
      ),
    ).toBeInTheDocument();
  });

  it("isn't shown for a single item (its own Remove button does that)", () => {
    cart(["pro"]);
    expect(screen.queryByRole("button", { name: "Clear cart" })).toBeNull();
  });
});

describe("purchase history", () => {
  const purchase = (n: number): Purchase => ({
    id: `p${n}`,
    item: "mock_interview",
    name: `Session ${n}`,
    kind: "service",
    priceCents: 10_000,
    startsAt: "2026-12-01T00:00:00Z",
    expiresAt: null,
    endedAt: null,
    createdAt: "2026-12-01T00:00:00Z",
    status: "bought",
  });

  it("shows the latest 3, then all of them on request", () => {
    render(
      <PurchaseHistory purchases={[1, 2, 3, 4, 5].map((n) => purchase(n))} />,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(SHOWN_AT_FIRST);
    expect(screen.getByText("Session 1")).toBeInTheDocument();
    expect(screen.queryByText("Session 4")).toBeNull();

    const more = screen.getByRole("button", { name: /Show all 5 purchases/ });
    expect(more).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(more);
    expect(screen.getAllByRole("listitem")).toHaveLength(5);

    fireEvent.click(screen.getByRole("button", { name: /Show fewer/ }));
    expect(screen.getAllByRole("listitem")).toHaveLength(SHOWN_AT_FIRST);
  });

  it("has no button when there are 3 or fewer", () => {
    render(<PurchaseHistory purchases={[1, 2, 3].map((n) => purchase(n))} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("Save button while saving", () => {
  it("says Saving… and can't be pressed again until the server answers", async () => {
    let answer!: (res: Response) => void;
    const fetch = vi.fn((url: string, init?: RequestInit) => {
      if (!init?.method) {
        return Promise.resolve(
          new Response(JSON.stringify({ schools: [] }), { status: 200 }),
        );
      }
      return new Promise<Response>((resolve) => {
        answer = resolve;
      });
    });
    vi.stubGlobal("fetch", fetch);
    vi.resetModules();
    const { SaveButton } = await import("@/components/schools/save-button");
    const school = {
      slug: "tufts",
      name: "Tufts",
    } as Parameters<typeof SaveButton>[0]["school"];
    render(<SaveButton school={school} variant="outline" />);

    const button = await screen.findByRole("button", { name: "Save Tufts" });
    await vi.waitFor(() => expect(button).toBeEnabled());
    fireEvent.click(button);
    expect(button).toHaveTextContent("Saving…");
    expect(button).toBeDisabled();
    fireEvent.click(button);
    const saves = () => fetch.mock.calls.filter(([, init]) => init?.method);
    await vi.waitFor(() => expect(saves()).toHaveLength(1));
    await new Promise((r) => setTimeout(r, 50));
    // The second click did nothing: still one request.
    expect(saves()).toHaveLength(1);

    await act(async () => {
      answer(new Response(null, { status: 204 }));
    });
    await vi.waitFor(() => expect(button).toHaveTextContent("Saved"));
    expect(button).toBeEnabled();
  });
});
