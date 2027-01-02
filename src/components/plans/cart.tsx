"use client";

import { Lock, ShoppingCart, Trash2, TriangleAlert, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  formatPrice,
  includedNote,
  PLAN_LENGTH,
  PRICE_CENTS,
  RENEWAL_CADENCE,
} from "@/content/plans";
import { redirectToLogin } from "@/lib/auth/client";
import {
  cartItemName,
  cartTotal,
  isPlanItem,
  type CartItem,
} from "@/lib/payments/cart";

/**
 * The refund rule for an item, shown before paying (they are in Terms, "Prices, payments and
 * refunds"). US auto-renewal rules want them next to the Pay button, not only after buying.
 */
export function refundRule(item: CartItem): string {
  if (item === "monthly") {
    return "Monthly: not refundable. Switching renewal off stops the next charge, and the plan stays open to its last day.";
  }
  if (isPlanItem(item)) {
    return `${cartItemName(item)}: a full refund if you cancel within 7 days. After that, the months started are charged and the rest is refunded.`;
  }
  return `${cartItemName(item)}: a full refund within 7 days if not booked yet. A booked session can be moved or refunded up to 24 hours before.`;
}

/**
 * The cart on the My plan page: what's in it, the total, and "Pay" (which opens Stripe's own
 * payment page; card details are typed there, never on DentiVara).
 */
export function Cart({
  items,
  testMode,
  renew,
  onRenewChange,
  onRemove,
  onClear,
  includedIn = null,
  upgrade,
}: {
  items: CartItem[];
  testMode: boolean;
  /** Renew the plan in the cart automatically. */
  renew: boolean;
  onRenewChange: (renew: boolean) => void;
  onRemove: (item: CartItem) => void;
  /** Empties the cart ("Clear cart", after a confirmation). */
  onClear: () => void;
  /** "Pro" or "Premium" when one is in the cart or in use: it already includes the services. */
  includedIn?: string | null;
  /** The plan in the cart replaces the plan in use: its price after credit. */
  upgrade?: {
    plan: CartItem;
    priceCents: number;
    creditCents: number;
    fromName: string;
  } | null;
}) {
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (items.length === 0) return null;
  const prices =
    upgrade && items.includes(upgrade.plan)
      ? { [upgrade.plan]: upgrade.priceCents }
      : {};
  const total = cartTotal(items, prices);
  const priceOf = (item: CartItem) =>
    (prices as Partial<Record<CartItem, number>>)[item] ?? PRICE_CENTS[item];
  const plan = items.find(isPlanItem);

  // Empties the cart in one go, after asking (QA bug 4): shown from 2 items, where removing
  // them one by one starts to be a chore.
  function clearCart() {
    if (
      window.confirm(
        `Remove all ${items.length} items from your cart? Nothing has been paid for them.`,
      )
    ) {
      onClear();
    }
  }

  async function pay() {
    setPaying(true);
    setError(null);
    try {
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(plan ? { items, renew } : { items }),
      });
      if (res.status === 401) {
        redirectToLogin();
        return;
      }
      const data: { url?: string; error?: string } = await res
        .json()
        .catch(() => ({}));
      if (!res.ok || !data.url) {
        setError(
          data.error ??
            "We couldn't open the payment page. Please try again in a moment.",
        );
        setPaying(false);
        return;
      }
      // Stripe's payment page; it sends the browser back to My plan afterwards.
      window.location.assign(data.url);
    } catch {
      setError(
        "We couldn't reach the server. Check your connection and try again.",
      );
      setPaying(false);
    }
  }

  return (
    <section
      aria-labelledby="cart"
      className="border-aqua-200 shadow-soft rounded-3xl border bg-white p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="cart"
          tabIndex={-1}
          className="text-ink-950 flex items-center gap-2 text-lg font-semibold focus:outline-none"
        >
          <ShoppingCart aria-hidden="true" className="text-aqua-600 size-5" />
          Your cart
        </h2>
        {items.length > 1 && (
          <button
            type="button"
            onClick={clearCart}
            disabled={paying}
            className="text-ink-600 hover:bg-ink-50 hover:text-ink-900 inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold disabled:opacity-50"
          >
            <Trash2 aria-hidden="true" className="size-4" />
            Clear cart
          </button>
        )}
      </div>
      <ul className="divide-ink-100 mt-3 divide-y">
        {items.map((item) => (
          <li key={item} className="flex items-center gap-3 py-3 text-sm">
            <span className="min-w-0 flex-1">
              <span className="text-ink-900 block font-medium">
                {cartItemName(item)}
              </span>
              <span className="text-ink-600 mt-0.5 block text-xs">
                {isPlanItem(item)
                  ? `Starts when you pay, lasts ${PLAN_LENGTH[item]}`
                  : "One session, to use within 1 month"}
              </span>
              {includedIn && !isPlanItem(item) && (
                <span className="mt-0.5 block text-xs font-medium text-amber-800">
                  {includedNote(item, includedIn)}
                </span>
              )}
              {upgrade?.plan === item && (
                <span className="text-aqua-800 mt-0.5 block text-xs font-medium">
                  Upgrade from {upgrade.fromName}
                  {upgrade.creditCents > 0 &&
                    `: ${formatPrice(upgrade.creditCents)} credit for its unused time`}
                  . Your {upgrade.fromName} plan ends when you pay.
                </span>
              )}
              {isPlanItem(item) && (
                <label className="text-ink-800 mt-2 flex cursor-pointer items-start gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={renew}
                    disabled={paying}
                    onChange={(e) => onRenewChange(e.target.checked)}
                    className="accent-aqua-700 mt-0.5 size-4 shrink-0"
                  />
                  <span>
                    Renew automatically {RENEWAL_CADENCE[item]} (
                    {formatPrice(PRICE_CENTS[item])}). You can switch it off any
                    time on this page.
                  </span>
                </label>
              )}
            </span>
            <span className="text-right tabular-nums">
              {priceOf(item) !== PRICE_CENTS[item] && (
                <span className="text-ink-500 block text-xs line-through">
                  {formatPrice(PRICE_CENTS[item])}
                </span>
              )}
              <span className="text-ink-950 font-semibold">
                {formatPrice(priceOf(item))}
              </span>
            </span>
            <button
              type="button"
              onClick={() => onRemove(item)}
              disabled={paying}
              className="text-ink-500 hover:bg-ink-50 hover:text-ink-900 inline-flex size-9 items-center justify-center rounded-full disabled:opacity-50"
              aria-label={`Remove ${cartItemName(item)}`}
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </li>
        ))}
      </ul>
      <div className="border-ink-100 mt-1 flex items-center justify-between border-t pt-3">
        <span className="text-ink-700 text-sm font-medium">Total</span>
        <span className="font-display text-ink-950 text-2xl font-medium tabular-nums">
          {formatPrice(total)}
        </span>
      </div>
      {testMode && (
        <p className="mt-3 rounded-2xl bg-amber-50 p-3 text-xs text-amber-900">
          <strong>Test mode: no real money is taken.</strong> Pay with the test
          card 4242 4242 4242 4242, any future date and any 3-digit code.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
      <div className="text-ink-700 mt-3 text-xs leading-relaxed">
        <p className="text-ink-900 font-semibold">Refunds and cancelling</p>
        <ul className="mt-1 list-disc space-y-0.5 pl-4">
          {items.map((item) => (
            <li key={item}>{refundRule(item)}</li>
          ))}
        </ul>
        <p className="mt-1.5">
          By paying you agree to the{" "}
          <Link
            href="/terms#payments"
            className="text-aqua-800 font-medium underline underline-offset-2"
          >
            payment and refund terms
          </Link>
          . Every case is explained in our{" "}
          <Link
            href="/refunds"
            className="text-aqua-800 font-medium underline underline-offset-2"
          >
            refund policy
          </Link>
          .
        </p>
      </div>
      <button
        type="button"
        onClick={pay}
        disabled={paying}
        className="bg-ink-900 hover:bg-ink-800 mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-6 text-base font-semibold text-white disabled:opacity-60"
      >
        <Lock aria-hidden="true" className="size-4" />
        {paying ? "Opening the payment page…" : `Pay ${formatPrice(total)}`}
      </button>
      {paying ? (
        <div
          role="status"
          className="mt-3 flex items-start gap-3 rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 text-amber-950"
        >
          <TriangleAlert
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-amber-600"
          />
          <p className="text-sm">
            <strong className="block text-base">
              Please don&apos;t close this page or press Back.
            </strong>
            Taking you to Stripe&apos;s secure payment page…
          </p>
        </div>
      ) : (
        <p className="text-ink-600 mt-2 text-center text-xs">
          You pay on Stripe&apos;s secure page. We never see your card number.
        </p>
      )}
    </section>
  );
}
