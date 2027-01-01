"use client";

import { CircleCheck, CircleX, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { formatPrice } from "@/content/plans";

/** Looks this many times, 2 seconds apart, before saying the payment is still on its way. */
const TRIES = 10;
const WAIT_MS = 2_000;

type Order = {
  id: string;
  status: "pending" | "paid" | "expired" | "review";
  totalCents: number;
  testMode: boolean;
  items: { item: string; name: string }[];
};

type State =
  | { status: "none" }
  | { status: "waiting" }
  | { status: "paid"; order: Order }
  | { status: "slow" }
  | { status: "review" }
  | { status: "cancelled" }
  | { status: "renewal-on" }
  | { status: "renewal-cancelled" };

/**
 * What Stripe sent the browser back with: an order (?order=…&paid=1 or &cancelled=1), or a card
 * saved to switch renewal on (?renewal=on or =cancelled).
 */
function returned():
  { orderId: string; paid: boolean } | { renewal: "on" | "cancelled" } | null {
  const params = new URLSearchParams(window.location.search);
  const renewal = params.get("renewal");
  if (renewal === "on" || renewal === "cancelled") return { renewal };
  const orderId = params.get("order");
  if (!orderId || !/^[a-z0-9]{10,40}$/i.test(orderId)) return null;
  return { orderId, paid: params.get("paid") === "1" };
}

/**
 * The message after Stripe's payment page: waits until the payment is confirmed, then says
 * what was added (and tells the page to load the new plan). Cancelled: nothing was charged.
 */
export function PaymentReturn({
  onPaid,
  onRenewalSaved,
}: {
  onPaid: () => void;
  /** A card was saved for renewal: load the plan again (Stripe's message may take a moment). */
  onRenewalSaved: () => void;
}) {
  const [state, setState] = useState<State>({ status: "none" });
  // Read once: the address is cleaned straight after, and in development React runs this
  // effect twice, so the second run must still know which order came back.
  const backRef = useRef<ReturnType<typeof returned> | undefined>(undefined);

  useEffect(() => {
    if (backRef.current === undefined) backRef.current = returned();
    const back = backRef.current;
    if (!back) return;
    // Take ?order=… out of the address so a reload doesn't show the message again.
    window.history.replaceState(null, "", window.location.pathname);
    if ("renewal" in back) {
      if (back.renewal === "cancelled") {
        setState({ status: "renewal-cancelled" });
        return;
      }
      setState({ status: "renewal-on" });
      const timers = [1_500, 4_000, 8_000].map((ms) =>
        setTimeout(onRenewalSaved, ms),
      );
      return () => timers.forEach(clearTimeout);
    }
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    if (!back.paid) {
      // Stripe's Back link says "cancelled", but the payment may have gone through anyway (a
      // QR or bank payment finishing, an old tab): ask the server before saying nothing was
      // charged (QA Payments PY-03).
      void (async () => {
        let order: Order | null = null;
        try {
          const res = await fetch(`/api/payments/orders/${back.orderId}`, {
            cache: "no-store",
          });
          if (res.ok) order = await res.json();
        } catch {
          // Unknown: say cancelled, as Stripe did; a payment that went through still shows
          // on My plan.
        }
        if (stopped) return;
        if (order?.status === "paid") {
          setState({ status: "paid", order });
          onPaid();
        } else if (order?.status === "review") {
          setState({ status: "review" });
        } else {
          setState({ status: "cancelled" });
        }
      })();
      return () => {
        stopped = true;
      };
    }
    setState({ status: "waiting" });
    const check = async (tryNumber: number) => {
      try {
        const res = await fetch(`/api/payments/orders/${back.orderId}`, {
          cache: "no-store",
        });
        if (res.ok) {
          const order: Order = await res.json();
          if (stopped) return;
          if (order.status === "paid") {
            setState({ status: "paid", order });
            onPaid();
            return;
          }
          if (order.status === "review") {
            setState({ status: "review" });
            return;
          }
        }
      } catch {
        // Try again below.
      }
      if (stopped) return;
      if (tryNumber >= TRIES) setState({ status: "slow" });
      else timer = setTimeout(() => check(tryNumber + 1), WAIT_MS);
    };
    check(1);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
    // Once, when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (state.status === "none") return null;
  if (state.status === "waiting") {
    return (
      <Banner tone="wait" icon={<Loader2 className="size-6 animate-spin" />}>
        <strong className="block text-lg">Confirming your payment…</strong>
        <span className="mt-1 block font-semibold">
          Please don&apos;t close this page, refresh or press Back.
        </span>
        <span className="mt-1 block">
          This takes a few seconds. You won&apos;t be charged twice.
        </span>
      </Banner>
    );
  }
  if (state.status === "paid") {
    const { order } = state;
    return (
      <Banner tone="good" icon={<CircleCheck className="size-5" />}>
        <strong>Payment received: {formatPrice(order.totalCents)}.</strong>{" "}
        Added to your account: {order.items.map((i) => i.name).join(", ")}.
        {order.testMode && " (Test payment: no real money was taken.)"}
      </Banner>
    );
  }
  if (state.status === "slow") {
    return (
      <Banner tone="info" icon={<Loader2 className="size-5" />}>
        Your payment is still being confirmed. It usually takes under a minute:
        reload this page shortly. You won&apos;t be charged twice.
      </Banner>
    );
  }
  if (state.status === "review") {
    return (
      <Banner tone="bad" icon={<CircleX className="size-5" />}>
        We need to check this payment before adding it. We&apos;ll email you
        within one working day; there&apos;s no need to pay again.
      </Banner>
    );
  }
  if (state.status === "renewal-on") {
    return (
      <Banner tone="good" icon={<CircleCheck className="size-5" />}>
        <strong>Auto-renew is on.</strong> Your card is saved with Stripe.
        Nothing is charged until your plan ends.
      </Banner>
    );
  }
  if (state.status === "renewal-cancelled") {
    return (
      <Banner tone="info" icon={<CircleX className="size-5" />}>
        Auto-renew wasn&apos;t switched on: no card was saved.
      </Banner>
    );
  }
  return (
    <Banner tone="info" icon={<CircleX className="size-5" />}>
      Payment cancelled. Nothing was charged, and your cart is still here.
    </Banner>
  );
}

function Banner({
  tone,
  icon,
  children,
}: {
  tone: "good" | "bad" | "info" | "wait";
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  const tones = {
    good: "border-emerald-200 bg-emerald-50 text-emerald-900",
    bad: "border-red-200 bg-red-50 text-red-900",
    info: "border-aqua-200 bg-aqua-50 text-ink-900",
    // While a payment is being confirmed: hard to miss.
    wait: "border-2 border-amber-400 bg-amber-50 text-amber-950 text-base shadow-soft",
  };
  return (
    <div
      role="status"
      className={`flex items-start gap-3 rounded-2xl border p-4 text-sm ${tones[tone]}`}
    >
      <span aria-hidden="true" className="mt-px shrink-0">
        {icon}
      </span>
      <p className="min-w-0">{children}</p>
    </div>
  );
}
