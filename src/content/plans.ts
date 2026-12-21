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
  billing?: Record<Billing, Pick<PlanCard, "id" | "name" | "price" | "cadence">>;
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
    ],
  },
  {
    id: "yearly",
    name: "Monthly or Yearly",
    price: "$20",
    cadence: "a month, or $200 a year",
    tagline: "On your own, with a monthly webinar",
    billing: {
      monthly: { id: "monthly", name: "Monthly", price: "$20", cadence: "a month" },
      yearly: {
        id: "yearly",
        name: "Yearly",
        price: "$200",
        cadence: "a year ($16.67 a month)",
      },
    },
    features: [
      "The complete website: every school, no limits",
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
      "Documents prep",
      "CAAPID application prep and review (for every school you apply to)",
      "Interview prep and 2 mock interviews",
      "Bench test guidance and 4 reviews",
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
      "A 1-hour one-to-one call every two weeks, for 1 year",
    ],
  },
];

export type ServiceCard = { id: ServiceId; name: string; price: string };

/** Single services anyone can add, on any plan. */
export const SERVICE_CARDS: ServiceCard[] = [
  { id: "interview_prep", name: "Interview prep (90 min)", price: "$200" },
  {
    id: "mock_interview",
    name: "Mock interview and review (90 min)",
    price: "$200",
  },
  {
    id: "bench_prep",
    name: "Bench test prep and review (90 min)",
    price: "$300",
  },
  { id: "documents", name: "Documents prep and review", price: "$200" },
  {
    id: "caapid_filing",
    name: "CAAPID application filing help and review",
    price: "$200",
  },
];

/** What a super admin can give by hand: every plan and service, with its price. */
export const GRANTABLE: { id: PaidPlanId | ServiceId; label: string }[] = [
  { id: "monthly", label: "Monthly plan ($20, 1 month)" },
  { id: "yearly", label: "Yearly plan ($200, 1 year)" },
  { id: "pro", label: "Pro plan ($1,499, 1 year)" },
  { id: "premium", label: "Premium plan ($2,799, 1 year)" },
  ...SERVICE_CARDS.map((s) => ({ id: s.id, label: `${s.name} (${s.price})` })),
];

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
  createdAt: string;
  /** Services are "bought"; plans are "active", "expired" or "ended" (stopped early). */
  status: "active" | "expired" | "ended" | "bought";
};

/** GET /api/plan, and the `plan` part of the admin's user details. */
export type PlanSummary = {
  plan: PlanId;
  startedAt: string | null;
  expiresAt: string | null;
  purchases: Purchase[];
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
