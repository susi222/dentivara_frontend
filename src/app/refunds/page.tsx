import type { Metadata } from "next";
import Link from "next/link";
import {
  Email,
  LegalPage,
  LegalSection,
  LegalTable,
  legalSections,
} from "@/components/legal/legal-page";
import { legal } from "@/content/legal";

export const metadata: Metadata = {
  title: "Refund policy",
  description:
    "When DentiVara plans and single services are refunded, how much, and how the money comes back.",
  alternates: { canonical: "/refunds" },
};

/*
 * Refund policy (QA bug 38): the refund rules of the Terms of Service ("Prices, payments and
 * refunds") in one place, in plain words. It adds no rules of its own: keep it in step with
 * the Terms, which apply if the two ever differ.
 */
const s = legalSections({
  plans: "Plans",
  upgrades: "Upgrades",
  services: "Single services",
  "charged-twice": "Charged twice by mistake",
  "how-paid": "How the money comes back",
  "how-to": "How to cancel or ask for a refund",
});

const link = "text-aqua-700 font-semibold underline underline-offset-2";

export default function RefundsPage() {
  return (
    <LegalPage
      title="Refund policy"
      intro={
        <p>
          What you get back if you cancel a plan or a single service. These are
          the same rules as in our{" "}
          <Link href="/terms#payments" className={link}>
            Terms of Service
          </Link>
          , written out in one place; if the two ever differ, the Terms apply.
        </p>
      }
      summary={[
        <>
          <strong>Yearly, Pro and Premium:</strong> a full refund if you cancel
          within 7 days of starting. After that, the months started are charged
          and the rest is refunded.
        </>,
        <>
          <strong>Monthly</strong> isn&apos;t refunded. Cancelling stops the
          next renewal, and the plan stays open to its last day.
        </>,
        <>
          <strong>Single services:</strong> a full refund within 7 days if not
          booked yet, and a booked session can be moved or refunded up to 24
          hours before.
        </>,
        <>
          My plan shows the exact refund <strong>before</strong> you confirm
          cancelling.
        </>,
        <>
          Refunds go back the way you paid, in the same currency, usually within
          5 to 10 business days for cards.
        </>,
      ]}
      sections={s}
      other={{ href: "/terms", label: "Terms of Service" }}
    >
      <LegalSection {...s.plans}>
        <LegalTable
          caption="Refunds for plans"
          head={["Plan", "Cancel within 7 days", "Cancel after 7 days"]}
          rows={[
            [
              <strong key="m">Monthly ($20)</strong>,
              "No refund",
              "No refund. Renewal stops and the plan stays open to its last day.",
            ],
            [
              <strong key="y">Yearly ($200)</strong>,
              "Full refund, and the plan ends that day",
              "The months started are charged at $20 each (the Monthly price); the rest is refunded.",
            ],
            [
              <strong key="p">Pro ($1,499) and Premium ($2,799)</strong>,
              "Full refund, and the plan ends that day",
              "The months started are charged at one twelfth of the price each; the rest is refunded.",
            ],
          ]}
        />
        <ul>
          <li>
            The full refund within 7 days is for a plan with no session used
            yet. Sessions used are charged at their single-service price.
          </li>
          <li>
            After 7 days, the plan stays open to the end of the month it is in.
          </li>
          <li>
            A month runs from the start date to the day before the same date
            next month (for example, January 10 to February 9).
          </li>
        </ul>
        <h3>Example</h3>
        <p>
          You buy Pro for $1,499 on January 10 and cancel on March 20. Three
          months have started (January 10, February 10 and March 10), so 3 ×
          $124.92 = $374.76 is charged and $1,124.24 is refunded. Your plan
          stays open until April 9.
        </p>
      </LegalSection>

      <LegalSection {...s.upgrades}>
        <p>
          When you upgrade (for example, Yearly to Pro), the new plan starts
          that day and the unused months of your old plan come off its price.
          For refunds, the new plan counts at its full value: what you paid for
          the upgrade plus that credit. So if you cancel within 7 days of
          upgrading, everything you paid for both plans is refunded; after that,
          the months started on the new plan are charged as above.
        </p>
      </LegalSection>

      <LegalSection {...s.services}>
        <p>
          Each single service is one session, to use within 1 month of buying.
        </p>
        <ul>
          <li>
            <strong>Not booked yet:</strong> a full refund if you ask within 7
            days of buying. After that there is no refund, but you can still use
            it within the month.
          </li>
          <li>
            <strong>Booked, and you cancel more than 24 hours before:</strong>{" "}
            move it to another time (up to 2 times, within the month) or have a
            full refund.
          </li>
          <li>
            <strong>
              Less than 24 hours before, or you don&apos;t attend:
            </strong>{" "}
            no refund, and the session counts as used.
          </li>
          <li>
            <strong>If we cancel:</strong> you choose a new time, with 1 extra
            month to use it, or a full refund.
          </li>
          <li>
            <strong>Documents review and CAAPID help</strong> (no live session):
            a full refund until you send your documents and we start the review;
            no refund after that.
          </li>
          <li>
            <strong>Not used within the month:</strong> it expires, with no
            refund.
          </li>
        </ul>
      </LegalSection>

      <LegalSection {...s["charged-twice"]}>
        <p>
          If a plan is paid for twice (for example, two payment pages open at
          once), you only get one plan and the second payment is refunded in
          full, automatically. You don&apos;t need to ask.
        </p>
      </LegalSection>

      <LegalSection {...s["how-paid"]}>
        <ul>
          <li>
            Refunds go back to the card or account you paid with. We can&apos;t
            send them anywhere else.
          </li>
          <li>
            If Stripe&apos;s payment page charged you in your own currency (for
            example Indian rupees), the refund is paid in that currency at the
            same rate as your payment, so you get back exactly what you paid for
            the refunded part.
          </li>
          <li>
            Card refunds usually arrive within 5 to 10 business days, depending
            on your bank. The refund, its amount and date show in the purchase
            history on My plan.
          </li>
        </ul>
      </LegalSection>

      <LegalSection {...s["how-to"]}>
        <ul>
          <li>
            <strong>Plans:</strong> on My plan, press{" "}
            <strong>Cancel my plan</strong>. You see the exact refund before you
            confirm.
          </li>
          <li>
            <strong>Single services</strong>, or any question about a refund:
            email us at <Email address={legal.supportEmail} /> with the email
            address of your account.
          </li>
        </ul>
      </LegalSection>
    </LegalPage>
  );
}
