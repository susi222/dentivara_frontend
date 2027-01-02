import type { Metadata } from "next";
import Link from "next/link";
import {
  Email,
  LegalPage,
  LegalSection,
  legalSections,
} from "@/components/legal/legal-page";
import { legal } from "@/content/legal";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The agreement for using DentiVara: what it is and is not, your account, fair use, ownership, and our responsibilities.",
  alternates: { canonical: "/terms" },
};

/*
 * Terms of Service: the agreement users accept with the sign-up checkbox. The structure
 * follows common practice in published terms (key points, numbered sections, fair use,
 * ownership, paid services, disputes, general terms); the wording is our own.
 */
const s = legalSections({
  agreement: "Agreeing to these terms",
  "who-can-use": "Who can use DentiVara",
  account: "Your account and its security",
  "what-it-is": "What DentiVara does",
  "what-it-is-not": "What DentiVara does not do",
  "school-information": "School information",
  "fair-use": "Fair use",
  "your-content": "Your information and feedback",
  ownership: "Our content and trademarks",
  "copyright-complaints": "Copyright and trademark complaints",
  "other-websites": "Other websites and services",
  payments: "Prices, payments and refunds",
  ending: "Ending your account or the service",
  notices: "How we contact you",
  disclaimers: "Disclaimers",
  liability: "Limit of our liability",
  indemnity: "Your responsibility for misuse",
  disputes: "Solving disputes",
  law: "Governing law",
  changes: "Changes to these terms",
  general: "General terms",
  contact: "Contact us",
});

const link = "text-aqua-700 font-semibold underline underline-offset-2";

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      intro={
        <p>
          These terms are the agreement between you and{" "}
          <strong>{legal.companyName}</strong> (
          {legal.companyName === "DentiVara" ? (
            ""
          ) : (
            <>&ldquo;DentiVara&rdquo;, </>
          )}
          &ldquo;we&rdquo;, &ldquo;us&rdquo;) for using the DentiVara website
          and app. Please read them with our{" "}
          <Link href="/privacy" className={link}>
            Privacy Policy
          </Link>
          , which explains how we handle your information.
        </p>
      }
      summary={[
        <>
          DentiVara is a <strong>planning tool</strong>. It is not affiliated
          with any dental school, ADEA or CAAPID, and it does not apply for you.
        </>,
        <>
          <strong>No admission is guaranteed.</strong> Schools make every
          decision, and your readiness percentage is not your chance of
          admission.
        </>,
        <>
          School requirements and deadlines change.{" "}
          <strong>
            Always confirm them on the school&apos;s official website
          </strong>{" "}
          before you apply.
        </>,
        <>
          Your information stays yours. You can download it or delete your
          account at any time.
        </>,
        <>
          DentiVara is free today. We will never charge you without asking
          first.
        </>,
      ]}
      sections={s}
      other={{ href: "/privacy", label: "Privacy Policy" }}
    >
      <LegalSection {...s.agreement}>
        <p>
          By ticking the box at sign-up, or by using DentiVara, you agree to
          these terms. If you do not agree, please do not use DentiVara. If you
          use DentiVara on behalf of an organisation, you confirm you are
          allowed to accept these terms for it.
        </p>
      </LegalSection>

      <LegalSection {...s["who-can-use"]}>
        <ul>
          <li>You must be at least 18 years old.</li>
          <li>
            DentiVara is meant for internationally trained dentists planning to
            apply to U.S. advanced-standing DDS or DMD programs, and for people
            helping them.
          </li>
          <li>
            You may not use DentiVara if we have closed your account before for
            breaking these terms, or if the law does not allow you to.
          </li>
        </ul>
      </LegalSection>

      <LegalSection {...s.account}>
        <ul>
          <li>
            Give accurate information when you sign up, and keep it up to date.
          </li>
          <li>
            One person per account. Do not share it or sign up for someone else.
          </li>
          <li>
            Keep your password private and do not reuse one from another site.
            You are responsible for what happens under your account.
          </li>
          <li>
            If you think someone else has used your account, tell us straight
            away at <Email address={legal.supportEmail} />.
          </li>
          <li>
            Keep access to the email address on your account. It is your
            username, and it is how you reset your password. If you lose access
            to it, contact us at <Email address={legal.supportEmail} /> while
            you can still sign in.
          </li>
        </ul>
      </LegalSection>

      <LegalSection {...s["what-it-is"]}>
        <p>DentiVara helps you:</p>
        <ul>
          <li>
            browse and compare information about U.S. advanced-standing dental
            programs;
          </li>
          <li>
            track your exams, scores, evaluations and documents on{" "}
            <strong>My Requirements</strong>;
          </li>
          <li>
            see how your profile compares with each school&apos;s published
            requirements;
          </li>
          <li>
            track each application on <strong>Apply &amp; Track</strong>, and
            get ready for interviews and bench tests on{" "}
            <strong>Interview Prep</strong>.
          </li>
        </ul>
        <p>
          We may improve, change or remove features over time. If a change takes
          away something important, we will tell you first.
        </p>
      </LegalSection>

      <LegalSection {...s["what-it-is-not"]}>
        <ul>
          <li>
            <strong>
              We are not affiliated with any dental school, ADEA or CAAPID,
            </strong>{" "}
            and they do not endorse DentiVara.
          </li>
          <li>
            <strong>We do not guarantee admission.</strong> Every admissions
            decision is made by the school alone.
          </li>
          <li>
            <strong>Readiness is not your chance of admission.</strong> The
            readiness percentage only shows how many of your preparation and
            application steps you have marked as done, and whether your scores
            meet a school&apos;s published minimums.
          </li>
          <li>
            <strong>We are not your application service.</strong> You apply
            through CAAPID and the schools; we do not submit anything for you.
          </li>
          <li>
            <strong>
              We do not give legal, immigration or professional advice.
            </strong>{" "}
            For visa or licensing questions, ask a qualified adviser.
          </li>
        </ul>
      </LegalSection>

      <LegalSection {...s["school-information"]}>
        <p>
          We gather school information from official program sources and show
          where and when we last checked it. We use AI tools to help collect and
          summarise this information, so it may contain mistakes. Schools change
          requirements, fees and deadlines without telling us, so our
          information may be out of date or incomplete.{" "}
          <strong>
            Always confirm requirements and deadlines on the school&apos;s
            official website before you apply.
          </strong>{" "}
          If you spot a mistake, please tell us at{" "}
          <Email address={legal.supportEmail} /> and we will check it.
        </p>
      </LegalSection>

      <LegalSection {...s["fair-use"]}>
        <p>When you use DentiVara, do not:</p>
        <ul>
          <li>enter false information, or pretend to be someone else;</li>
          <li>
            try to get into another person&apos;s account, or parts of DentiVara
            you are not allowed to use;
          </li>
          <li>
            copy, scrape, download in bulk or resell DentiVara&apos;s content or
            data, or use bots or automated tools to collect it;
          </li>
          <li>
            copy DentiVara&apos;s design or features to build a competing
            service;
          </li>
          <li>
            disrupt or overload the service, test its security without our
            written permission, or upload harmful code;
          </li>
          <li>use DentiVara for anything illegal, harmful or fraudulent.</li>
        </ul>
        <p>
          If you break these rules, we may suspend or close your account (see
          section {s.ending.n}).
        </p>
      </LegalSection>

      <LegalSection {...s["your-content"]}>
        <ul>
          <li>
            <strong>Your information is yours.</strong> You allow us to store
            and use what you enter only to run DentiVara for you, as the Privacy
            Policy explains. This permission ends when you delete your account.
          </li>
          <li>
            <strong>Feedback.</strong> If you send us ideas or suggestions, we
            may use them to improve DentiVara without paying you or owing you
            anything. We will not publish your name with them without asking.
          </li>
        </ul>
      </LegalSection>

      <LegalSection {...s.ownership}>
        <ul>
          <li>
            The DentiVara name, logo, app, design, text, guides, checklists and
            illustrations belong to us or the people who licensed them to us.
            You may use them for your own applications, but not copy, sell or
            republish them.
          </li>
          <li>
            Dental school names and trademarks belong to their owners. We use
            school names only to identify each school, not to suggest a
            partnership, and we do not show school logos.
          </li>
          <li>
            Facts about schools, such as deadlines and requirements, come from
            the schools&apos; public sources.
          </li>
        </ul>
      </LegalSection>

      <LegalSection {...s["copyright-complaints"]}>
        <p>
          If you believe something on DentiVara uses your copyright or trademark
          without permission, including a school&apos;s name or logo, email{" "}
          <Email address={legal.supportEmail} /> with: what the material is,
          where it appears on DentiVara, and how to contact you. We will review
          it promptly and remove or correct it where needed.
        </p>
      </LegalSection>

      <LegalSection {...s["other-websites"]}>
        <p>
          DentiVara links to other websites, such as schools&apos; official
          program pages, CAAPID, ADEA and exam providers. Their own terms and
          privacy policies apply there. We do not control them and are not
          responsible for their content, fees or availability.
        </p>
      </LegalSection>

      <LegalSection {...s.payments}>
        <p>
          Prices are in US dollars and shown on My plan before you pay. On the
          payment page, Stripe may show the price in your own currency (for
          example Indian rupees) at a rate fixed for that payment, and charge
          you that amount; a refund is paid back in the same currency at the
          same rate. You pay on the secure page of our payment provider, Stripe;
          DentiVara never sees or stores your card number. Fees charged by
          schools, CAAPID, exam providers or credential evaluators are separate
          and are never paid through DentiVara.
        </p>
        <h3>How plans are counted</h3>
        <p>
          A plan starts the day you pay. A month runs from the start date to the
          day before the same date next month (for example, January 10 to
          February 9), to the end of that day (UTC). Monthly lasts 1 month;
          Yearly, Pro and Premium last 12 months. Charging is by the month: a
          month that has started is charged in full.
        </p>
        <h3>Automatic renewal</h3>
        <p>
          A plan renews automatically only if you choose it (the box is unticked
          to start with). A renewing plan is charged its full price to the card
          you used, on the day after its last day, until you turn auto-renew off
          on My plan. We email you 30 days before a yearly plan renews. If a
          renewal payment fails, your plan stays open for 3 days while the card
          is tried again.
        </p>
        <h3>Cancelling and refunds</h3>
        <ul>
          <li>
            <strong>Monthly</strong> is not refunded. Cancelling stops the next
            renewal, and the plan stays open to its last day.
          </li>
          <li>
            <strong>Yearly, Pro and Premium:</strong> cancelled within 7 days of
            starting, with no session used, you get a full refund and the plan
            ends that day. After that, the months started so far are charged
            (for Yearly, $20 each, the Monthly price; for Pro and Premium, one
            twelfth of the price each), and the rest is refunded. Sessions used
            are charged at their single price. The plan stays open to the end of
            the month it is in.
          </li>
          <li>
            My plan shows the exact refund before you confirm. Refunds go back
            the way you paid, in the same currency, and card refunds usually
            arrive in 5 to 10 business days. Our{" "}
            <Link href="/refunds" className={link}>
              refund policy
            </Link>{" "}
            explains every case with examples.
          </li>
        </ul>
        <h3>Upgrades</h3>
        <p>
          You can move up from Monthly to Yearly, Pro or Premium, from Yearly to
          Pro or Premium, and from Pro to Premium. The new plan starts that day,
          and the unused months of your plan (worked out as for a refund; for
          Monthly, the month&apos;s price) come off its price. To move to a
          smaller plan, cancel yours first.
        </p>
        <h3>Single services</h3>
        <p>
          Anyone can buy a single service, on any plan. Each is one session, to
          be used within 1 month of buying it.
        </p>
        <ul>
          <li>
            <strong>Not booked yet:</strong> a full refund if you ask within 7
            days of buying. After that there is no refund, but you can still use
            it within the month.
          </li>
          <li>
            <strong>Booked, and you cancel more than 24 hours before:</strong>{" "}
            you can move it to another time (up to 2 times, within the month) or
            have a full refund.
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

      <LegalSection {...s.ending}>
        <ul>
          <li>
            <strong>You</strong> can delete your account at any time from your
            Profile page. It is closed straight away and deleted for good{" "}
            {legal.deletionGraceDays} days later, as the Privacy Policy
            describes; you can keep it by logging in before then and choosing to
            keep it.
          </li>
          <li>
            <strong>We</strong> may suspend or close your account if you break
            these terms, if the law requires it, or to protect others. Where we
            can, we will tell you why first and give you a chance to download
            your information.
          </li>
          <li>
            If we close DentiVara completely, we will give you at least 30
            days&apos; notice so you can download your information.
          </li>
          <li>
            Sections that by their nature should continue after your account
            ends (for example, {s.ownership.n}, {s.disclaimers.n} to {s.law.n})
            still apply.
          </li>
        </ul>
      </LegalSection>

      <LegalSection {...s.notices}>
        <p>
          You agree that we can send you notices about your account, these terms
          or the Privacy Policy electronically: in the app or by email to the
          address on your account. Please keep it up to date.
        </p>
      </LegalSection>

      <LegalSection {...s.disclaimers}>
        <p>
          DentiVara is provided &ldquo;as is&rdquo; and &ldquo;as
          available&rdquo;. As far as the law allows, we do not promise that it
          will always be available or free of errors, or that school information
          is complete, accurate or current. You decide where and when to apply,
          and you are responsible for checking requirements with each school.
        </p>
      </LegalSection>

      <LegalSection {...s.liability}>
        <p>
          As far as the law allows, we are not liable for indirect or
          consequential losses, such as a missed deadline, a rejected
          application, lost fees or lost opportunities. Our total liability to
          you for all claims is limited to the greater of the amount you paid us
          in the 12 months before the claim, or {legal.liabilityCap}.
        </p>
        <p>
          Nothing in these terms limits liability that cannot be limited by law,
          such as for fraud, or takes away your rights as a consumer.
        </p>
      </LegalSection>

      <LegalSection {...s.indemnity}>
        <p>
          If you misuse DentiVara or break these terms or the law, and someone
          makes a claim against us because of it, you agree to cover our
          reasonable losses and costs, as far as the law allows.
        </p>
      </LegalSection>

      <LegalSection {...s.disputes}>
        <p>
          If you have a problem with DentiVara, please email{" "}
          <Email address={legal.supportEmail} /> first and give us 30 days to
          try to solve it. Most problems can be fixed quickly this way. If we
          cannot agree, either of us can take the matter to the courts named in
          section {s.law.n}.
        </p>
      </LegalSection>

      <LegalSection {...s.law}>
        <p>
          These terms are governed by the laws of {legal.governingState}, United
          States. Disputes will be heard in the courts of {legal.courts}, unless
          the consumer law of the country where you live gives you the right to
          bring a claim there.
        </p>
      </LegalSection>

      <LegalSection {...s.changes}>
        <p>
          We may update these terms as DentiVara or the law changes. If a change
          is important, we will tell you in the app or by email at least 14 days
          before it takes effect. If you keep using DentiVara after that, the
          new terms apply; if you do not agree, you can delete your account. The
          date at the top shows when they last changed.
        </p>
      </LegalSection>

      <LegalSection {...s.general}>
        <ul>
          <li>
            These terms and the Privacy Policy are the whole agreement between
            you and us about DentiVara.
          </li>
          <li>
            If a court finds part of these terms unenforceable, the rest still
            applies.
          </li>
          <li>
            If we do not enforce a term straight away, we can still enforce it
            later.
          </li>
          <li>
            We are not responsible for delays or failures caused by events
            outside our reasonable control, such as power or internet outages.
          </li>
          <li>
            You may not transfer your account or these terms to someone else. We
            may transfer them if DentiVara is merged or sold, and your rights
            under them will not be reduced.
          </li>
        </ul>
      </LegalSection>

      <LegalSection {...s.contact}>
        <p>
          {legal.companyName}
          <br />
          {legal.address}
          <br />
          Support and questions: <Email address={legal.supportEmail} />
        </p>
      </LegalSection>
    </LegalPage>
  );
}
