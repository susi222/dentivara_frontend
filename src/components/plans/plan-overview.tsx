"use client";

import { PageSpinner } from "@/components/ui/page-spinner";
import { Check, Gem, Plus, ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { formatDay } from "@/components/admin/format";
import { LoadError } from "@/components/status/load-error";
import { legal } from "@/content/legal";
import {
  BUY_NOTE,
  FREE_LIMITS,
  formatPrice,
  INCLUDED_LIST,
  PAY_NOTE,
  PLAN_CARDS,
  PLAN_NAMES,
  RENEWS_BY_DEFAULT,
  cardFor,
  type Billing,
  SERVICE_CARDS,
  SERVICE_TERMS,
  type PlanId,
  type PlanSummary,
} from "@/content/plans";
import { redirectToLogin } from "@/lib/auth/client";
import { load } from "@/lib/load";
import {
  cartTotal,
  isPlanItem,
  useCart,
  type CartItem,
} from "@/lib/payments/cart";
import { BillingSwitch } from "./billing-switch";
import { CancelledBanner, CancelPlan, type CancelResult } from "./cancel-plan";
import { Cart } from "./cart";
import { CartJump } from "./cart-jump";
import { PaymentReturn } from "./payment-return";
import { PurchaseHistory } from "./purchase-history";
import { RenewalSwitch } from "./renewal-switch";

/** GET /api/payments/config: online payment is open (and in Stripe's test mode). */
type PaymentsConfig = { enabled: boolean; testMode: boolean };

/** Higher includes everything below; only higher plans are offered. */
const RANK: Record<PlanId, number> = {
  free: 0,
  monthly: 1,
  yearly: 1,
  pro: 2,
  premium: 3,
};

/** The My plan page: the plan in force, its dates, the other plans, and the history. */
export function PlanOverview() {
  const [state, setState] = useState<
    | { status: "loading" }
    | { status: "error" }
    | { status: "ready"; summary: PlanSummary }
  >({ status: "loading" });

  // The Monthly / Yearly switch; until it is used, it shows the user's own billing.
  const [chosenBilling, setChosenBilling] = useState<Billing | null>(null);
  // Bumped by "Try again" (and after a payment) to load once more.
  const [attempt, setAttempt] = useState(0);
  const router = useRouter();
  /**
   * The plan changed (paid, cancelled): load it again, and redraw the server-made parts too
   * (the plan box in the corner, the Free limits), which otherwise kept the old plan until the
   * next page (QA bug list, Dec 2026).
   */
  const planChanged = () => {
    setAttempt((n) => n + 1);
    router.refresh();
  };
  const [payments, setPayments] = useState<PaymentsConfig>({
    enabled: false,
    testMode: true,
  });
  const cart = useCart();
  // What the last "Cancel my plan" did (shown once, after the plan reloads).
  const [cancelResult, setCancelResult] = useState<CancelResult | null>(null);
  // The cart's "Renew automatically" box; until it's used, the plan's default (Monthly on).
  const [renewChoice, setRenewChoice] = useState<{
    plan: CartItem;
    renew: boolean;
  } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    load("/api/payments/config", { signal: controller.signal })
      .then(async (res) => {
        if (res.ok) setPayments(await res.json());
      })
      .catch(() => {
        // Payments stay closed: the page shows the "contact us" way.
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load("/api/plan", { signal: controller.signal, cache: "no-store" })
      .then(async (res) => {
        if (res.status === 401) {
          redirectToLogin();
          return;
        }
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        setState({ status: "ready", summary: await res.json() });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error(error);
        setState({ status: "error" });
      });
    return () => controller.abort();
  }, [attempt]);

  // On a paid plan, only upgrades can be bought: any other plan left in the cart (from before
  // paying, or another tab) is taken out.
  const planInCart = cart.items.find(isPlanItem);
  const upgrades =
    state.status === "ready" ? (state.summary.upgrades ?? null) : null;
  const notAllowed =
    state.status === "ready" &&
    state.summary.plan !== "free" &&
    planInCart !== undefined &&
    !upgrades?.some((u) => u.plan === planInCart);
  const renew =
    planInCart && renewChoice?.plan === planInCart
      ? renewChoice.renew
      : planInCart
        ? RENEWS_BY_DEFAULT[planInCart]
        : false;
  useEffect(() => {
    if (notAllowed && planInCart) cart.remove(planInCart);
  }, [notAllowed, planInCart, cart]);

  return (
    <div className="space-y-6">
      <PaymentReturn
        onPaid={() => {
          cart.clear();
          planChanged();
        }}
        onRenewalSaved={() => setAttempt((n) => n + 1)}
      />
      {body()}
    </div>
  );

  function body() {
    if (state.status === "loading") {
      return <PageSpinner label="Loading your plan…" className="min-h-96" />;
    }
    if (state.status === "error") {
      return (
        <LoadError
          what="your plan"
          onRetry={() => {
            setState({ status: "loading" });
            setAttempt((n) => n + 1);
          }}
        />
      );
    }

    const { plan, startedAt, expiresAt, purchases } = state.summary;
    const free = plan === "free";
    // Pro or Premium in the cart, or in use: the single services are already part of it.
    const coveringPlan =
      planInCart === "pro" || planInCart === "premium"
        ? planInCart
        : plan === "pro" || plan === "premium"
          ? plan
          : null;
    const coveringName = coveringPlan === "premium" ? "Premium" : "Pro";
    const cancelled = state.summary.cancelled === true;
    // The upgrade price of each plan the user can move to (Free: the list price).
    const upgradeTo = (id: PlanId) =>
      free ? null : (upgrades?.find((u) => u.plan === id) ?? null);
    const cartUpgrade =
      planInCart && upgradeTo(planInCart)
        ? {
            plan: planInCart,
            priceCents: upgradeTo(planInCart)!.priceCents,
            creditCents: upgradeTo(planInCart)!.creditCents,
            fromName: PLAN_NAMES[plan],
          }
        : null;
    const billing: Billing =
      chosenBilling ?? (plan === "monthly" ? "monthly" : "yearly");
    const mail = `mailto:${legal.supportEmail}?subject=${encodeURIComponent("DentiVara plan")}`;
    // Plans are bought online from Free, and upgraded online from a paid plan.
    const canBuy = (id: PlanId) =>
      payments.enabled && id !== "free" && (free || upgradeTo(id) !== null);
    // One click adds; pressing again (a slow page, a double click) shows the cart instead of
    // taking it out, so the button never flips back and forth (QA bug list, Dec 2026).
    // Remove items in the cart itself.
    const toggle = (item: CartItem) => {
      if (!cart.items.includes(item)) {
        cart.add(item);
        return;
      }
      const heading = document.getElementById("cart");
      heading
        ?.closest("section")
        ?.scrollIntoView?.({ behavior: "smooth", block: "start" });
      heading?.focus({ preventScroll: true });
    };
    const cartTotalCents = cartTotal(
      cart.items,
      cartUpgrade ? { [cartUpgrade.plan]: cartUpgrade.priceCents } : {},
    );

    return (
      <div className="space-y-6">
        <section
          aria-labelledby="current-plan"
          className="border-ink-100 shadow-soft rounded-3xl border bg-white p-6"
        >
          <p className="text-ink-600 text-sm font-medium">Your plan</p>
          <h2
            id="current-plan"
            className="font-display text-ink-950 mt-1 flex items-center gap-2 text-3xl font-medium"
          >
            <Gem aria-hidden="true" className="text-aqua-600 size-7" />
            {PLAN_NAMES[plan]}
          </h2>
          {free ? (
            <p className="text-ink-700 mt-2 text-sm">
              You can see full details for {FREE_LIMITS.schools} schools, save{" "}
              {FREE_LIMITS.saved} and track {FREE_LIMITS.tracked}, and try
              samples of every checklist. Upgrade for everything.
            </p>
          ) : (
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="bg-aqua-50 rounded-2xl p-4">
                <dt className="text-ink-600 text-xs font-medium">Started</dt>
                <dd className="text-ink-950 mt-1 text-lg font-semibold">
                  {startedAt ? formatDay(startedAt) : "—"}
                </dd>
              </div>
              <div className="bg-aqua-50 rounded-2xl p-4">
                <dt className="text-ink-600 text-xs font-medium">Ends</dt>
                <dd className="text-ink-950 mt-1 text-lg font-semibold">
                  {expiresAt ? formatDay(expiresAt) : "—"}
                </dd>
              </div>
            </dl>
          )}
          {cancelResult && <CancelledBanner result={cancelResult} />}
          {payments.enabled && !free && cancelled && !cancelResult && (
            <p className="text-ink-700 mt-4 text-sm">
              <strong>Cancelled.</strong> Your plan stays open to the end of{" "}
              {expiresAt ? formatDay(expiresAt) : "its last day"}, then your
              account moves to Free.
            </p>
          )}
          {payments.enabled && !free && !cancelled && state.summary.renewal && (
            <RenewalSwitch
              plan={plan as Exclude<PlanId, "free">}
              renewal={state.summary.renewal}
              expiresAt={expiresAt}
              onChanged={() => setAttempt((n) => n + 1)}
            />
          )}
          {payments.enabled && !free && state.summary.cancel && (
            <CancelPlan
              plan={plan as Exclude<PlanId, "free">}
              quote={state.summary.cancel}
              onCancelled={(result) => {
                setCancelResult(result as CancelResult);
                planChanged();
              }}
            />
          )}
        </section>

        <section aria-labelledby="all-plans">
          <h2
            id="all-plans"
            className="font-display text-ink-950 text-2xl font-medium"
          >
            {free ? "Upgrade your plan" : "All plans"}
          </h2>
          <p className="text-ink-700 mt-1 text-sm">
            {payments.enabled ? PAY_NOTE : BUY_NOTE}{" "}
            <a
              href={mail}
              className="text-aqua-700 font-semibold underline underline-offset-2"
            >
              {legal.supportEmail}
            </a>
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <BillingSwitch
              value={billing}
              onChange={setChosenBilling}
              name="plan-billing"
            />
            {payments.enabled && cart.items.length > 0 && (
              <a
                id="go-to-cart"
                href="#cart"
                // Wide screens show "View cart" beside the plan box at the top instead.
                className="lg:hidden bg-aqua-50 text-aqua-800 ring-aqua-300 hover:bg-aqua-100 inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold ring-1"
              >
                <ShoppingCart aria-hidden="true" className="size-4" />
                Go to cart ({cart.items.length}) · {formatPrice(cartTotalCents)}
              </a>
            )}
          </div>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {PLAN_CARDS.map((base) => {
              const card = cardFor(base, billing);
              const isCurrent = card.id === plan;
              return (
                <li
                  key={base.id}
                  className={`flex flex-col rounded-3xl border p-5 ${
                    isCurrent
                      ? "border-aqua-500 ring-aqua-500 bg-white ring-2"
                      : card.highlighted
                        ? "bg-ink-900 border-transparent text-white"
                        : "border-ink-100 bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-semibold">{card.name}</h3>
                    {isCurrent && (
                      <span className="bg-aqua-100 text-aqua-800 rounded-full px-2.5 py-0.5 text-xs font-semibold">
                        Your plan
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-sm sm:min-h-[2lh] ${card.highlighted && !isCurrent ? "text-aqua-300" : "text-aqua-700"}`}
                  >
                    {card.tagline}
                  </p>
                  <p className="mt-3">
                    <span className="font-display text-3xl font-medium">
                      {card.price}
                    </span>{" "}
                    <span
                      className={`text-xs ${card.highlighted && !isCurrent ? "text-ink-300" : "text-ink-600"}`}
                    >
                      {card.cadence}
                    </span>
                  </p>
                  <ul className="mt-3 flex-1 space-y-2">
                    {card.features.map((f) => (
                      <li key={f} className="flex gap-2 text-sm">
                        <Check
                          aria-hidden="true"
                          className="text-aqua-500 mt-0.5 size-4 shrink-0"
                          strokeWidth={3}
                        />
                        {f}
                      </li>
                    ))}
                  </ul>
                  {canBuy(card.id) && upgradeTo(card.id) && (
                    <p
                      className={`mt-3 text-xs ${card.highlighted ? "text-aqua-200" : "text-aqua-800"}`}
                    >
                      Upgrade now for{" "}
                      <strong>
                        {formatPrice(upgradeTo(card.id)!.priceCents)}
                      </strong>
                      {upgradeTo(card.id)!.creditCents > 0 &&
                        ` (${formatPrice(upgradeTo(card.id)!.creditCents)} off for your ${PLAN_NAMES[plan]} plan)`}
                    </p>
                  )}
                  {canBuy(card.id) && (
                    <AddButton
                      inCart={cart.items.includes(card.id as CartItem)}
                      onClick={() => toggle(card.id as CartItem)}
                      name={`${card.name} plan`}
                      dark={card.highlighted}
                      label={free ? "Add to cart" : "Upgrade"}
                    />
                  )}
                  {payments.enabled &&
                    !free &&
                    !isCurrent &&
                    card.id !== "free" &&
                    RANK[card.id] < RANK[plan] && (
                      <p
                        className={`mt-4 text-xs ${card.highlighted ? "text-ink-300" : "text-ink-600"}`}
                      >
                        This plan is smaller than yours. To switch to it, cancel
                        your plan first (see the refund above), then buy this
                        one.
                      </p>
                    )}
                  {!payments.enabled &&
                    !isCurrent &&
                    card.id !== "free" &&
                    RANK[card.id] >= RANK[plan] && (
                      <a
                        href={mail}
                        className={`mt-4 inline-flex min-h-11 items-center justify-center rounded-full px-4 text-sm font-semibold ${
                          card.highlighted
                            ? "bg-aqua-400 text-ink-950 hover:bg-aqua-300"
                            : "bg-ink-900 hover:bg-ink-800 text-white"
                        }`}
                        aria-label={`Contact us to get ${card.name}`}
                      >
                        Get {card.name}
                      </a>
                    )}
                </li>
              );
            })}
          </ul>
        </section>

        <section
          aria-labelledby="services"
          className="border-ink-100 rounded-3xl border bg-white p-6"
        >
          <h2 id="services" className="text-ink-950 text-lg font-semibold">
            Add a single service
          </h2>
          <p className="text-ink-700 mt-1 text-sm">
            Available on any plan, Free included. {SERVICE_TERMS}
          </p>
          {coveringPlan && (
            <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
              {coveringName} already includes every one of these (
              {INCLUDED_LIST}). Add one only if you want an extra session.
            </p>
          )}
          <ul className="divide-ink-100 mt-3 divide-y">
            {SERVICE_CARDS.map((s) => (
              <li
                key={s.id}
                className="flex items-start justify-between gap-4 py-3 text-sm"
              >
                <span>
                  <span className="text-ink-900 block font-medium">
                    {s.name}
                  </span>
                  <span className="text-ink-600 mt-0.5 block">
                    {s.description}
                  </span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-2">
                  <span className="text-ink-950 font-semibold tabular-nums">
                    {s.price}
                  </span>
                  {payments.enabled && (
                    <AddButton
                      small
                      inCart={cart.items.includes(s.id)}
                      onClick={() => toggle(s.id)}
                      name={s.name}
                      label="Add"
                    />
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {payments.enabled && (
          <Cart
            items={cart.items}
            testMode={payments.testMode}
            renew={renew}
            onRenewChange={(value) =>
              planInCart && setRenewChoice({ plan: planInCart, renew: value })
            }
            onRemove={cart.remove}
            onClear={cart.clear}
            includedIn={coveringPlan ? coveringName : null}
            upgrade={cartUpgrade}
          />
        )}
        {payments.enabled && (
          <CartJump count={cart.items.length} totalCents={cartTotalCents} />
        )}

        <section
          aria-labelledby="history"
          className="border-ink-100 rounded-3xl border bg-white p-6"
        >
          <h2 id="history" className="text-ink-950 text-lg font-semibold">
            Purchase history
          </h2>
          <div className="mt-2">
            <PurchaseHistory purchases={purchases} />
          </div>
        </section>
      </div>
    );
  }
}

/** "Add to cart", or "In cart" (pressed again, it shows the cart). */
function AddButton({
  inCart,
  onClick,
  name,
  label,
  dark = false,
  small = false,
}: {
  inCart: boolean;
  onClick: () => void;
  name: string;
  label: string;
  dark?: boolean;
  small?: boolean;
}) {
  const size = small
    ? "min-h-11 px-3.5 text-xs sm:min-h-9"
    : "mt-4 min-h-11 px-4 text-sm w-full";
  const look = inCart
    ? dark
      ? "bg-white/10 text-white ring-1 ring-white/40"
      : "bg-aqua-50 text-aqua-800 ring-1 ring-aqua-300"
    : dark
      ? "bg-aqua-400 text-ink-950 hover:bg-aqua-300"
      : "bg-ink-900 hover:bg-ink-800 text-white";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={
        inCart ? `${name} is in the cart. Go to cart` : `Add ${name} to cart`
      }
      className={`inline-flex items-center justify-center gap-1.5 rounded-full font-semibold ${size} ${look}`}
    >
      {inCart ? (
        <Check aria-hidden="true" className="size-4" strokeWidth={3} />
      ) : (
        <Plus aria-hidden="true" className="size-4" />
      )}
      {inCart ? "In cart" : label}
    </button>
  );
}
