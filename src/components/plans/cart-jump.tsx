"use client";

import { ArrowDown, ShoppingCart } from "lucide-react";
import { useEffect, useState } from "react";
import { formatPrice } from "@/content/plans";

/**
 * A floating "View cart" button on My plan: once something is in the cart, it stays at the
 * bottom of the screen (above the phone tab bar) with the count and total, and scrolls to the
 * cart. It hides while the cart itself is on screen.
 */
export function CartJump({
  count,
  totalCents,
}: {
  count: number;
  totalCents: number;
}) {
  const [cartOnScreen, setCartOnScreen] = useState(false);
  const hasItems = count > 0;

  useEffect(() => {
    if (!hasItems) return;
    const cart = document.getElementById("cart")?.closest("section");
    // Older browsers without IntersectionObserver just keep the button showing.
    if (!cart || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setCartOnScreen(entry.isIntersecting),
      { threshold: 0.2 },
    );
    observer.observe(cart);
    return () => observer.disconnect();
  }, [hasItems]);

  if (!hasItems) return null;
  const items = `${count} ${count === 1 ? "item" : "items"}`;

  function jump(event: React.MouseEvent<HTMLAnchorElement>) {
    const heading = document.getElementById("cart");
    if (!heading) return;
    event.preventDefault();
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    heading.scrollIntoView({
      behavior: calm ? "auto" : "smooth",
      block: "start",
    });
  }

  return (
    <>
      {/* Says what changed for screen readers, whether or not the button shows. */}
      <p className="sr-only" role="status">
        {items} in your cart
      </p>
      {!cartOnScreen && (
        <div className="pointer-events-none fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-30 flex justify-center px-4 lg:right-6 lg:bottom-6 lg:left-auto">
          <a
            href="#cart"
            onClick={jump}
            className="bg-ink-900 hover:bg-ink-800 shadow-lift pointer-events-auto inline-flex min-h-12 items-center gap-2.5 rounded-full px-5 text-sm font-semibold text-white"
          >
            <span className="relative">
              <ShoppingCart aria-hidden="true" className="size-5" />
              <span
                aria-hidden="true"
                className="bg-aqua-400 text-ink-950 absolute -top-2 -right-2.5 inline-flex size-5 items-center justify-center rounded-full text-[11px] font-bold"
              >
                {count}
              </span>
            </span>
            <span>
              View cart · {items} · {formatPrice(totalCents)}
            </span>
            <ArrowDown aria-hidden="true" className="size-4" />
          </a>
        </div>
      )}
    </>
  );
}
