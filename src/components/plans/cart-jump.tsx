"use client";

import { ArrowDown, ShoppingCart } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { formatPrice } from "@/content/plans";

/**
 * A floating "View cart" button on My plan: once something is in the cart, it stays on screen
 * with the count and total, and scrolls to the cart. Wide screens: always in the top-right
 * corner, beside the plan box (the header's #corner-slot), in place of the page's own "Go to
 * cart" button. Phones and tablets: at the bottom, above the tab bar, hidden while the cart
 * itself or the "Go to cart" button above the plans is on screen.
 */
export function CartJump({
  count,
  totalCents,
}: {
  count: number;
  totalCents: number;
}) {
  // The cart, or the page's own "Go to cart" button, is on screen: this one isn't needed (two
  // cart buttons at once looked like a mistake).
  const [cartOnScreen, setCartOnScreen] = useState(false);
  const hasItems = count > 0;

  useEffect(() => {
    if (!hasItems) return;
    const targets = [
      document.getElementById("cart")?.closest("section"),
      document.getElementById("go-to-cart"),
    ].filter((el): el is HTMLElement => !!el);
    // Older browsers without IntersectionObserver just keep the button showing.
    if (!targets.length || typeof IntersectionObserver === "undefined") return;
    const visible = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        setCartOnScreen(visible.size > 0);
      },
      { threshold: 0.2 },
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [hasItems]);

  // Wide screens put it in the corner beside the plan box, when the page has that slot.
  const [corner, setCorner] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const slot = document.getElementById("corner-slot");
    if (!slot || typeof window.matchMedia !== "function") return;
    const wide = window.matchMedia("(min-width: 1024px)");
    const update = () => setCorner(wide.matches ? slot : null);
    update();
    wide.addEventListener?.("change", update);
    return () => wide.removeEventListener?.("change", update);
  }, []);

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

  const icon = (
    <span className="relative">
      <ShoppingCart aria-hidden="true" className="size-5" />
      <span
        aria-hidden="true"
        className="bg-aqua-400 text-ink-950 absolute -top-2 -right-2.5 inline-flex size-5 items-center justify-center rounded-full text-[11px] font-bold"
      >
        {count}
      </span>
    </span>
  );

  return (
    <>
      {/* Says what changed for screen readers, whether or not the button shows. */}
      <p className="sr-only" role="status">
        {items} in your cart
      </p>
      {corner
        ? createPortal(
            <a
              href="#cart"
              onClick={jump}
              className="bg-ink-900 hover:bg-ink-800 shadow-lift inline-flex min-h-12 items-center gap-2.5 rounded-full px-5 text-sm font-semibold text-white"
            >
              {icon}
              <span>
                View cart<span className="sr-only">, {items}</span> ·{" "}
                {formatPrice(totalCents)}
              </span>
            </a>,
            corner,
          )
        : !cartOnScreen && (
            <div className="pointer-events-none fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-30 flex justify-center px-4">
              <a
                href="#cart"
                onClick={jump}
                className="bg-ink-900 hover:bg-ink-800 shadow-lift pointer-events-auto inline-flex min-h-12 items-center gap-2.5 rounded-full px-5 text-sm font-semibold text-white"
              >
                {icon}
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
