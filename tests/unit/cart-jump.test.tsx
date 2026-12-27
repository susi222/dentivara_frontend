import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CartJump } from "@/components/plans/cart-jump";

// jsdom has no IntersectionObserver: a stand-in the test can trigger.
let report: (onScreen: boolean) => void = () => {};
class FakeObserver {
  constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
    report = (onScreen) => callback([{ isIntersecting: onScreen }]);
  }
  observe() {}
  disconnect() {}
}

function page(count: number, totalCents: number) {
  return (
    <>
      <section>
        <h2 id="cart">Your cart</h2>
      </section>
      <CartJump count={count} totalCents={totalCents} />
    </>
  );
}

describe("the floating View cart button", () => {
  beforeEach(() => {
    vi.stubGlobal("IntersectionObserver", FakeObserver);
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
  });
  afterEach(() => vi.unstubAllGlobals());

  it("shows nothing while the cart is empty", () => {
    render(page(0, 0));
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("shows the count and total, and scrolls to the cart", async () => {
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;
    const { rerender } = render(page(1, 2000));
    expect(
      screen.getByRole("link", { name: /View cart · 1 item · \$20/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("1 item in your cart");

    rerender(page(2, 22000));
    const link = screen.getByRole("link", {
      name: /View cart · 2 items · \$220/,
    });
    await userEvent.click(link);
    expect(scroll).toHaveBeenCalledWith({ behavior: "smooth", block: "start" });
  });

  it("hides while the cart itself is on screen", () => {
    render(page(2, 22000));
    act(() => report(true));
    expect(screen.queryByRole("link")).toBeNull();
    act(() => report(false));
    expect(screen.getByRole("link")).toBeInTheDocument();
  });
});
