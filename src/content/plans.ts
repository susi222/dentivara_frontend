/**
 * DentiVara's plans and single services: what the home page, the My plan page and the admin
 * screens show. The backend keeps the same ids and prices (src/plans/catalog.ts there); keep the
 * two in step.
 */

export type PlanId = "free" | "monthly" | "yearly" | "pro" | "premium";
export type PaidPlanId = Exclude<PlanId, "free">;
export type ServiceId =
  | "interview_prep"
  | "mock_interview"
  | "bench_prep"
  | "documents"
  | "caapid_filing";

/** What the Free plan allows; the server enforces the same numbers. */
export const FREE_LIMITS = { schools: 5, saved: 2, tracked: 2 } as const;

export type PlanCard = {
  id: PlanId;
  name: string;
  price: string;
  cadence: string;
  tagline: string;
  features: string[];
  highlighted?: boolean;
  /** A card with a Monthly / Yearly switch: what it shows for each. */
  billing?: Record<
    Billing,
    Pick<PlanCard, "id" | "name" | "price" | "cadence">
  >;
};

/** The Monthly / Yearly switch on the plan cards. */
export type Billing = "monthly" | "yearly";

/** Yearly costs $200 instead of 12 x $20 = $240. */
export const YEARLY_SAVING = "Save $40";

/** The card as the switch shows it (cards without a switch are unchanged). */
export function cardFor(card: PlanCard, billing: Billing): PlanCard {
  return card.billing ? { ...card, ...card.billing[billing] } : card;
}

export const PLAN_CARDS: PlanCard[] = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    cadence: "",
    tagline: "Try the website",
    features: [
      `Full details for ${FREE_LIMITS.schools} schools (and compare them)`,
      `Save ${FREE_LIMITS.saved} schools and track ${FREE_LIMITS.tracked} applications`,
      "Samples of the requirements, interview and bench test checklists",
      "Your readiness score, to see what's left to do",
    ],
  },
  {
    id: "yearly",
    name: "Monthly or Yearly",
    price: "$20",
    cadence: "a month, or $200 a year",
    tagline: "On your own, with a monthly webinar",
    billing: {
      monthly: {
        id: "monthly",
        name: "Monthly",
        price: "$20",
        cadence: "a month",
      },
      yearly: {
        id: "yearly",
        name: "Yearly",
        price: "$200",
        cadence: "a year ($16.67 a month)",
      },
    },
    features: [
      "The complete website: every school, no limits",
      "Save and track as many schools as you like",
      "Every school's deadlines in one place",
      "All checklists: requirements, interview and bench test",
      "One group webinar every month",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: "$1,499",
    cadence: "for 1 year",
    tagline: "Full help with your applications",
    highlighted: true,
    features: [
      "Everything in Monthly / Yearly",
      "Documents prep and review: CV, statement of purpose and letters",
      "CAAPID application prep and review (for every school you apply to)",
      "Interview prep and 2 mock interviews with feedback",
      "Bench test guidance and 4 reviews of your work",
      "Logistics help",
      "One bonus session with a doctor",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    price: "$2,799",
    cadence: "for 1 year",
    tagline: "Hand-holding for the whole process",
    features: [
      "Everything in Pro",
      "A 1-hour one-to-one call every two weeks, for 1 year (26 calls)",
      "Use the calls for whatever you need help with next",
    ],
  },
];

export type ServiceCard = {
  id: ServiceId;
  name: string;
  price: string;
  /** One line on what the session is. */
  description: string;
};

/** Every single service is one session, to be used within a month of buying it. */
export const SERVICE_TERMS =
  "One session each, to use within 1 month of buying.";

/** Single services anyone can add, on any plan. */
export const SERVICE_CARDS: ServiceCard[] = [
  {
    id: "interview_prep",
    name: "Interview prep (90 min)",
    price: "$200",
    description:
      "One-to-one practice of common interview questions, with tips on your answers.",
  },
  {
    id: "mock_interview",
    name: "Mock interview and review (90 min)",
    price: "$200",
    description:
      "A full practice interview with a mentor, then written feedback.",
  },
  {
    id: "bench_prep",
    name: "Bench test prep and review (90 min)",
    price: "$300",
    description: "Guidance on bench test procedures and a review of your work.",
  },
  {
    id: "documents",
    name: "Documents prep and review",
    price: "$200",
    description:
      "A review of your CV, statement of purpose and letters, with edits.",
  },
  {
    id: "caapid_filing",
    name: "CAAPID application filing help and review",
    price: "$200",
    description: "Help filling in CAAPID and a full check before you submit.",
  },
];

/** What Pro (and so Premium) already includes of each single service (see the Pro card). */
export const INCLUDED_IN_PRO: Record<ServiceId, string> = {
  interview_prep: "interview prep",
  mock_interview: "2 mock interviews",
  bench_prep: "bench test guidance and 4 reviews",
  documents: "documents prep and review",
  caapid_filing: "CAAPID application prep and review",
};

/** "interview prep, 2 mock interviews, …": everything Pro includes, for one sentence. */
export const INCLUDED_LIST = Object.values(INCLUDED_IN_PRO).join(", ");

/**
 * Beside a single service when Pro or Premium is in the cart or in use: it's already included,
 * so it's only worth buying as an extra session.
 */
export function includedNote(service: ServiceId, planName: string): string {
  return `${planName} already includes ${INCLUDED_IN_PRO[service]}. Add this only if you want an extra session.`;
}

/** What a super admin can give by hand: every plan and service, with its price. */
export const GRANTABLE: { id: PaidPlanId | ServiceId; label: string }[] = [
  { id: "monthly", label: "Monthly plan ($20, 1 month)" },
  { id: "yearly", label: "Yearly plan ($200, 1 year)" },
  { id: "pro", label: "Pro plan ($1,499, 1 year)" },
  { id: "premium", label: "Premium plan ($2,799, 1 year)" },
  ...SERVICE_CARDS.map((s) => ({ id: s.id, label: `${s.name} (${s.price})` })),
];

/** What each plan and service costs, in US cents (the backend charges the same). */
export const PRICE_CENTS: Record<PaidPlanId | ServiceId, number> = {
  monthly: 20_00,
  yearly: 200_00,
  pro: 1499_00,
  premium: 2799_00,
  interview_prep: 200_00,
  mock_interview: 200_00,
  bench_prep: 300_00,
  documents: 200_00,
  caapid_filing: 200_00,
};

/** How long a plan bought online lasts, for the cart ("1 year"). */
export const PLAN_LENGTH: Record<PaidPlanId, string> = {
  monthly: "1 month",
  yearly: "1 year",
  pro: "1 year",
  premium: "1 year",
};

export const PLAN_NAMES: Record<PlanId, string> = {
  free: "Free",
  monthly: "Monthly",
  yearly: "Yearly",
  pro: "Pro",
  premium: "Premium",
};

/** One row of GET /api/plan's history. */
export type Purchase = {
  id: string;
  item: string;
  name: string;
  kind: "plan" | "service";
  priceCents: number;
  startsAt: string;
  expiresAt: string | null;
  endedAt: string | null;
  /** The plan was cancelled (it runs to the end of the month it was in, or ended at once). */
  cancelledAt?: string | null;
  createdAt: string;
  /**
   * Services are "bought"; plans are "active", "expired", "ended" (stopped early) or
   * "disputed" (paused: the payment was disputed with the bank).
   */
  status: "active" | "expired" | "ended" | "disputed" | "bought";
  /** Money given back for it, if any (from older servers: missing). */
  refund?: {
    amountCents: number;
    status: "pending" | "succeeded" | "failed";
    createdAt: string;
  } | null;
};

/** GET /api/plan, and the `plan` part of the admin's user details. */
export type PlanSummary = {
  plan: PlanId;
  startedAt: string | null;
  /** The plan's last day (it runs to the end of that day, UTC). */
  expiresAt: string | null;
  /** Automatic renewal of the plan in use (null on Free, and from older servers). */
  renewal?: {
    renews: boolean;
    /** A renewal payment failed; Stripe is trying the card again. */
    paymentFailed: boolean;
    /** When the next period would start (the day after the last day). */
    nextStartsOn: string | null;
    priceCents: number;
  } | null;
  /** Cancelling the plan in use now: the refund and when it would end. Null on Free or once cancelled. */
  cancel?: {
    refundCents: number;
    monthsCharged: number;
    fullRefund: boolean;
    endsAt: string;
    /** Given by an admin (paid offline): any refund is settled with the team. */
    offline: boolean;
  } | null;
  /** The plan in use is cancelled (it ends on expiresAt). */
  cancelled?: boolean;
  /** Plans it can be upgraded to, and what each costs now after the credit. */
  upgrades?: { plan: PaidPlanId; priceCents: number; creditCents: number }[];
  purchases: Purchase[];
};

/** How cancelling works, shown before the user confirms. */
export const CANCEL_RULES: Record<PaidPlanId, string> = {
  monthly:
    "Monthly isn't refunded: a month that has started is charged in full. Your plan stays open to its last day and doesn't renew.",
  yearly:
    "The months started so far are charged ($20 each, the Monthly price) and the rest is refunded to your card. Your plan stays open to the end of the month it's in.",
  pro: "The months started so far are charged (one twelfth of the price each) and the rest is refunded to your card. Your plan stays open to the end of the month it's in.",
  premium:
    "The months started so far are charged (one twelfth of the price each) and the rest is refunded to your card. Your plan stays open to the end of the month it's in.",
};

/**
 * Plans that renew automatically unless the user unticks it: none. The box starts unticked for
 * every plan, so renewal is the user's own choice (QA bug 36).
 */
export const RENEWS_BY_DEFAULT: Record<PaidPlanId, boolean> = {
  monthly: false,
  yearly: false,
  pro: false,
  premium: false,
};

/** "every month" / "every year", for a plan's renewal. */
export const RENEWAL_CADENCE: Record<PaidPlanId, string> = {
  monthly: "every month",
  yearly: "every year",
  pro: "every year",
  premium: "every year",
};

/** "$1,499.00" -> "$1,499"; keeps cents only when there are some. */
export function formatPrice(cents: number): string {
  const dollars = cents / 100;
  return `$${dollars.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(dollars) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

/** Where people ask to buy, until online payment opens. */
export const BUY_NOTE =
  "Online payment opens soon. To buy a plan or a service now, contact us and we'll set it up for you.";

/** The note above the plans once online payment is open. */
export const PAY_NOTE =
  "Add a plan or services to your cart and pay by card. Upgrading? The unused time on your plan comes off the price. Questions:";
