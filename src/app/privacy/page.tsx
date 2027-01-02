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
  title: "Privacy Policy",
  description:
    "What DentiVara collects, why, who can see it, how long we keep it, and how to download or delete your data.",
  alternates: { canonical: "/privacy" },
};

/*
 * Privacy Policy. The structure follows common practice in published policies (a key-points
 * summary, numbered sections, data grouped by where it comes from, extra notices by region);
 * the wording is our own. Every statement describes how the app works today: the User table,
 * the dentivara_session cookie, the activity log, Download my data and Delete my account.
 * If one of those changes, change this page with it.
 */
const s = legalSections({
  "who-we-are": "Who we are and what this policy covers",
  "what-we-collect": "Information we collect",
  "how-we-use": "How we use your information",
  "who-can-see": "Who can see your information",
  "other-websites": "Links to other websites",
  "how-long": "How long we keep your information",
  security: "How we protect your information",
  "your-rights": "Your rights and choices",
  emails: "Emails from us",
  cookies: "Cookies and browser storage",
  children: "Children",
  international: "Users outside the United States",
  "eu-uk": "Extra information for users in the EU and UK",
  "us-states": "Extra information for U.S. state residents",
  changes: "Changes to this policy",
  contact: "Contact us",
});

const link = "text-aqua-700 font-semibold underline underline-offset-2";

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro={
        <p>
          This policy explains what DentiVara collects when you use our website
          and app, why we collect it, and the choices you have. We have tried to
          keep it short and in plain words.
        </p>
      }
      summary={[
        <>
          We collect only what we need to help you plan your applications: your
          account details and the progress you choose to enter.
        </>,
        <>
          We <strong>do not sell</strong> your data, show you ads, or share it
          with dental schools, CAAPID or ADEA.
        </>,
        <>
          You can <strong>download</strong> or <strong>delete</strong> all your
          data at any time from your Profile page.
        </>,
        <>
          We use one cookie, only to keep you signed in. No tracking or
          advertising cookies. We count page visits anonymously, without
          cookies.
        </>,
        <>
          Questions? Email <Email address={legal.privacyEmail} />.
        </>,
      ]}
      sections={s}
      other={{ href: "/terms", label: "Terms of Service" }}
    >
      <LegalSection {...s["who-we-are"]}>
        <p>
          DentiVara is a planning tool for internationally trained dentists
          applying to U.S. advanced-standing DDS and DMD programs. It is run by{" "}
          <strong>{legal.companyName}</strong>, {legal.address} (
          {legal.companyName === "DentiVara" ? (
            ""
          ) : (
            <>&ldquo;DentiVara&rdquo;, </>
          )}
          &ldquo;we&rdquo;, &ldquo;us&rdquo;). We decide how your information is
          used, so we are responsible for it (in EU and UK terms, the
          &ldquo;controller&rdquo;).
        </p>
        <p>
          This policy covers the DentiVara website and app. It does not cover
          other websites we link to, such as dental schools&apos; websites or
          CAAPID (see section {s["other-websites"].n}).
        </p>
      </LegalSection>

      <LegalSection {...s["what-we-collect"]}>
        <h3>Information you give us</h3>
        <LegalTable
          caption="Information you give us"
          head={["Kind of information", "Examples", "Required?"]}
          rows={[
            [
              "Account details",
              "First and last name, email address, password",
              "Yes, to create an account",
            ],
            [
              "Phone number",
              "Your mobile number with its country code. One account per number, so it helps keep each account to one person; we may also use it to contact you about your account or a session you booked",
              "Yes, to create an account",
            ],
            ["Location", "U.S. state (or outside the U.S.), time zone", "No"],
            ["Gender", "Female, male, non-binary or prefer not to say", "No"],
            [
              "Exams and scores",
              "INBDE, NBDE or DAT status; TOEFL status and scores",
              "No",
            ],
            [
              "Application accounts",
              "Whether you have an ADA DENTPIN and an ADEA CAAPID account (yes or no only; we never ask for the numbers)",
              "No",
            ],
            ["Credential evaluation", "ECE or WES status and GPA", "No"],
            [
              "Document progress",
              "Resume, statement of purpose and letters status; CAAPID checklist",
              "No",
            ],
            ["School lists", "Schools you save or add to Apply & Track", "No"],
            [
              "Application progress",
              "Steps you tick (applied, invited, interview, bench test) and decisions",
              "No",
            ],
            ["Interview Prep", "Which checklist items you tick", "No"],
            [
              "Purchases",
              "Plans and services you buy, prices, dates, renewals, cancellations and refunds",
              "Only to buy something",
            ],
            [
              "Email choice",
              "Whether you want tips and updates by email, and why you unsubscribed if you tell us",
              "No",
            ],
            ["Messages to us", "What you write when you email us", "No"],
          ]}
        />
        <p>
          We store your password only as a secure one-way hash, so nobody at
          DentiVara can read it. We do not ask for your date of birth, passport,
          government ID or the documents themselves: you track your
          documents&apos; progress, you do not upload them.
        </p>
        <p>
          <strong>Payments.</strong> You pay on the secure page of our payment
          provider, Stripe. Your card number never reaches DentiVara and we
          never store it; Stripe keeps the card when a plan renews
          automatically. We keep only Stripe&apos;s reference numbers, the
          card&apos;s brand and last 4 digits, the amounts and dates, and
          whether each payment or refund succeeded. We keep these payment
          records for as long as tax and accounting laws require (usually
          several years), even after an account is deleted.
        </p>

        <h3>Information recorded when you use DentiVara</h3>
        <LegalTable
          caption="Information recorded automatically"
          head={["Kind of information", "Examples"]}
          rows={[
            [
              "Agreement record",
              "The date and time you agreed to our Terms of Service and this policy",
            ],
            ["Sign-ins", "When you signed in and when each session ends"],
            [
              "Activity log",
              "Important account events with the date, time and IP address: sign-up, sign-in, failed sign-in attempts, sign-out, password changes and resets, data downloads and account deletion, plus staff actions on your account (viewing it, resetting its password, suspending or deleting it)",
            ],
            [
              "Password reset codes",
              "When you ask to reset your password: a one-way hash of the 6-digit code we email you, when it expires, how many times it was tried, and the IP address that asked for it",
            ],
            [
              "Page visit counts",
              "Which page was visited (without search text or account IDs), the website you came from, and your country, device type, operating system and browser",
            ],
          ]}
        />
        <p>
          We count page visits with Vercel Web Analytics to see which parts of
          DentiVara are used. It does not use cookies or store your IP address,
          and the counts are not linked to your account or name. We do not use
          advertising tools or build a profile of your browsing.
        </p>

        <h3>Information from others</h3>
        <p>
          We do not buy or collect information about you from other companies.
          If DentiVara staff change your account (for example, reset your
          password at your request), that change is recorded in the activity
          log.
        </p>
      </LegalSection>

      <LegalSection {...s["how-we-use"]}>
        <p>We use your information only for these purposes:</p>
        <LegalTable
          caption="Why DentiVara uses your information"
          head={["Purpose", "Information used", "Legal basis (EU and UK)"]}
          rows={[
            [
              "Create your account and keep you signed in",
              "Account details, sign-ins",
              "Contract: needed to provide the service you asked for",
            ],
            [
              "Show your readiness, check it against each school's published requirements, and track your applications",
              "Exams, scores, evaluation, documents, school lists, application and Interview Prep progress",
              "Contract",
            ],
            [
              "Keep accounts secure, prevent misuse and fix problems",
              "Sign-ins, activity log, IP address",
              "Legitimate interests: a safe, working service",
            ],
            [
              "Answer your questions",
              "Account details and what you ask about",
              "Contract",
            ],
            [
              "Keep a record that you agreed to our terms",
              "Agreement record",
              "Legal obligation and legitimate interests",
            ],
            [
              "Understand how DentiVara is used overall (for example, how many users added a school or which pages are visited most), using totals that do not identify you",
              "Totals and averages, page visit counts",
              "Legitimate interests: improving the service",
            ],
          ]}
        />
        <ul>
          <li>We do not use your information for advertising.</li>
          <li>
            We do not use it to train artificial intelligence (AI) models, and
            no AI tool reads your personal information.
          </li>
          <li>
            We do not make automated decisions about you with legal or similar
            effects. Your readiness percentage is a planning aid that you can
            see and change; it is not a prediction of admission.
          </li>
        </ul>
      </LegalSection>

      <LegalSection {...s["who-can-see"]}>
        <ul>
          <li>
            <strong>You.</strong> Everything we hold about you is shown in the
            app, and you can download it.
          </li>
          <li>
            <strong>DentiVara staff.</strong> Authorised administrators can see
            your account, profile and application progress, and download them as
            a spreadsheet, to support you and run the service. Every staff
            action on an account is logged.
          </li>
          <li>
            <strong>Service providers.</strong> These companies process
            information for us, only to provide their service to us and under a
            contract:
            <ul>
              <li>
                <strong>Vercel</strong> hosts the website and app, and counts
                page visits anonymously.
              </li>
              <li>
                <strong>Supabase</strong> hosts the database where your account
                and progress are stored, in {legal.dataLocation}.
              </li>
              <li>
                <strong>Stripe</strong> takes card payments, keeps the card for
                plans that renew, and sends refunds. It receives your name,
                email address and card details, under{" "}
                <a
                  href="https://stripe.com/privacy"
                  className="text-aqua-700 font-semibold underline underline-offset-2"
                >
                  its own privacy policy
                </a>
                .
              </li>
              <li>
                <strong>Google (Gmail)</strong>, and later{" "}
                <strong>Resend</strong>, deliver the emails we send you, such as
                password reset codes. They receive your name, email address and
                the email itself.
              </li>
            </ul>
          </li>
          <li>
            <strong>When the law requires it.</strong> We may share information
            if a law, court order or government request requires it, or to
            protect the safety and rights of our users or others.
          </li>
          <li>
            <strong>If DentiVara changes hands.</strong> If DentiVara is merged
            or sold, your information may pass to the new owner. They must keep
            the promises in this policy, or tell you before anything changes.
          </li>
        </ul>
        <p>
          We do not sell your personal information or share it for targeted
          advertising. We do not send it to dental schools, CAAPID or ADEA; you
          apply to them yourself.
        </p>
      </LegalSection>

      <LegalSection {...s["other-websites"]}>
        <p>
          DentiVara links to other websites, such as dental schools&apos;
          official program pages, CAAPID, ADEA and exam providers. When you
          follow a link, that website&apos;s own privacy policy applies. We do
          not control those websites and are not responsible for how they handle
          your information.
        </p>
        <p>
          School pages show a map from <strong>OpenStreetMap</strong>. To show
          it, your browser loads the map from openstreetmap.org, which receives
          your IP address and browser details under its own privacy policy. We
          do not send it any of your account information.
        </p>
      </LegalSection>

      <LegalSection {...s["how-long"]}>
        <ul>
          <li>
            <strong>While your account is open,</strong> we keep your
            information so the app works for you.
          </li>
          <li>
            <strong>When you delete your account,</strong> we close it and sign
            you out straight away, and delete your profile, scores, school
            lists, application and Interview Prep progress for good{" "}
            {legal.deletionGraceDays} days later. Until then nobody can use the
            account, and you can keep it by logging in and choosing to keep it;
            after that it can&apos;t be recovered.
          </li>
          <li>
            <strong>Activity log:</strong> a short record of important actions
            is kept for {legal.activityLogRetention} for security, then deleted
            automatically. When your account is deleted for good, we remove your
            name and email address from it at the same time. What remains (that
            an account was deleted, when, and from which IP address) is kept
            until it is {legal.activityLogRetention} old, to show we handled
            your request.
          </li>
          <li>
            <strong>Sign-ins</strong> are deleted automatically once they
            expire.
          </li>
          <li>
            <strong>Password reset codes</strong> stop working after 10 minutes
            or once used, and are deleted automatically soon after.
          </li>
          <li>
            <strong>Page visit counts</strong> are kept by Vercel as totals that
            do not identify you.
          </li>
          <li>
            <strong>Emails to us</strong> are kept only as long as needed to
            answer you and keep a record of the request.
          </li>
        </ul>
      </LegalSection>

      <LegalSection {...s.security}>
        <ul>
          <li>Passwords are stored only as a one-way hash.</li>
          <li>
            You stay signed in with a random token in a secure, HTTP-only
            cookie. We store only a hash of that token. Sessions end after 7
            days, or 8 hours for staff.
          </li>
          <li>Information travels over an encrypted connection (HTTPS).</li>
          <li>
            Only authorised staff can see user information, and their actions
            are logged.
          </li>
          <li>
            After several failed sign-in attempts, we temporarily stop further
            attempts on that account and from that IP address. After repeated
            failures, we lock the account until you reset your password, and
            email you to let you know.
          </li>
          <li>
            If you forget your password, we email you a 6-digit code. We store
            only a hash of it. It expires after 10 minutes and can be tried at
            most 5 times. Choosing a new password signs you out on every device.
          </li>
          <li>
            If you forget which email address you signed up with, our support
            team may ask you a few questions to confirm it is really you before
            helping. We never tell anyone whether an email address has an
            account.
          </li>
        </ul>
        <p>
          No website is completely secure. If a security breach puts your
          information at risk, we will tell you and the relevant authorities as
          the law requires. Please use a strong password that you do not use
          anywhere else.
        </p>
      </LegalSection>

      <LegalSection {...s["your-rights"]}>
        <p>
          Wherever you live, you can do the following. Most of it you can do
          yourself in the app:
        </p>
        <LegalTable
          caption="Your rights and how to use them"
          head={["You can", "How"]}
          rows={[
            ["See your information", "Everything is shown in the app"],
            [
              "Get a copy of it",
              <>
                Profile page, <strong>Download my data</strong> (a JSON file you
                can open or move elsewhere)
              </>,
            ],
            [
              "Correct it",
              <>
                Edit your{" "}
                <Link href="/profile" className={link}>
                  Profile
                </Link>{" "}
                and{" "}
                <Link href="/preparation" className={link}>
                  My Requirements
                </Link>{" "}
                pages
              </>,
            ],
            [
              "Delete your account and information",
              <>
                Profile page, <strong>Delete my account</strong>, then confirm
                with your password (deleted for good after{" "}
                {legal.deletionGraceDays} days)
              </>,
            ],
            [
              "Object to or limit how we use it, or ask a question",
              <>
                Email <Email address={legal.privacyEmail} />
              </>,
            ],
          ]}
        />
        <p>
          We answer emailed requests within 30 days, or sooner if your local law
          requires. We may ask you to confirm your identity first. Using your
          rights is free, and we will not treat you differently for using them.
        </p>
        <h3>Complaints</h3>
        <p>
          If you are unhappy with how we handled your information, please
          contact us first so we can put it right. You can also complain to the
          data protection authority where you live.
        </p>
      </LegalSection>

      <LegalSection {...s.emails}>
        <p>
          We always email you about your account and payments: sign-in and
          password reset codes, a warning if your account is locked, receipts, a
          reminder 30 days before a yearly plan renews, a security issue, or an
          important change to this policy or our terms.
        </p>
        <p>
          Tips and updates are optional. The box for them is unticked when you
          sign up; tick it if you want them. Every such email has an unsubscribe
          link that works straight away, without signing in, and you can also
          turn them off or on at any time on your Profile. If you tell us why
          you unsubscribed, we keep your answer to improve our emails; your own
          words are removed if you delete your account.
        </p>
      </LegalSection>

      <LegalSection {...s.cookies}>
        <p>
          We use only what the app needs to work. We do not use advertising or
          tracking cookies. Our page visit counts (section{" "}
          {s["what-we-collect"].n}) do not use cookies or browser storage.
        </p>
        <LegalTable
          caption="Cookies and browser storage DentiVara uses"
          head={["Name", "Type", "What it does", "How long"]}
          rows={[
            [
              <code key="c">dentivara_session</code>,
              "Cookie",
              "Keeps you signed in",
              "Up to 7 days (8 hours for staff)",
            ],
            [
              "Get started guide setting",
              "Browser storage",
              "Remembers that you hid the Get started guide",
              "Until you show it again or clear your browser",
            ],
            [
              "Dashboard deadlines view",
              "Browser storage",
              "Remembers which deadlines you last chose to see (for example 1 week, or your saved schools)",
              "Until you clear your browser",
            ],
            [
              "Compare list and back link",
              "Browser tab storage",
              "Remembers schools you picked to compare and your place in the school list",
              "Until you close the tab",
            ],
          ]}
        />
        <p>
          Because these are strictly necessary for the service, we do not show a
          cookie banner. If we ever add optional cookies, we will ask for your
          consent first. Blocking the session cookie in your browser will stop
          you from signing in.
        </p>
      </LegalSection>

      <LegalSection {...s.children}>
        <p>
          DentiVara is for qualified dentists and is not meant for anyone under
          18. We do not knowingly collect information from children. If you
          believe a child has created an account, contact us and we will delete
          it.
        </p>
      </LegalSection>

      <LegalSection {...s.international}>
        <p>
          DentiVara is run from the United States, and your information is
          stored in {legal.dataLocation}. If you use DentiVara from another
          country, your information is transferred there, where data protection
          laws may differ from yours. Where the law requires, we protect these
          transfers with recognised safeguards, such as the European
          Commission&apos;s Standard Contractual Clauses. Many countries,
          including India, the EU and the UK, give you rights over your personal
          data; section {s["your-rights"].n} explains how to use them with us.
        </p>
      </LegalSection>

      <LegalSection {...s["eu-uk"]}>
        <p>
          If you are in the European Union, the European Economic Area or the
          United Kingdom, the GDPR or UK GDPR applies. Section{" "}
          {s["how-we-use"].n} lists the legal basis for each use. Besides the
          rights in section {s["your-rights"].n}, you can ask us to restrict how
          we use your information, object to uses based on our legitimate
          interests, and complain to your local data protection authority.
        </p>
      </LegalSection>

      <LegalSection {...s["us-states"]}>
        <p>
          If you live in California or another U.S. state with a consumer
          privacy law, you have the right to know what personal information we
          collect and how we use it (this policy), to get a copy, to correct it,
          and to delete it, without being treated differently. We do not sell or
          share personal information for targeted advertising, and we do not use
          sensitive personal information to infer things about you. You can use
          your rights in the app or by emailing{" "}
          <Email address={legal.privacyEmail} />. Someone you authorise can also
          ask on your behalf; we will check that they have your permission.
        </p>
      </LegalSection>

      <LegalSection {...s.changes}>
        <p>
          We will update this policy when the app or the law changes. If a
          change is important, we will tell you in the app or by email before it
          takes effect. The date at the top shows when it last changed.
        </p>
      </LegalSection>

      <LegalSection {...s.contact}>
        <p>
          {legal.companyName}
          <br />
          {legal.address}
          <br />
          Privacy questions and requests: <Email address={legal.privacyEmail} />
        </p>
      </LegalSection>
    </LegalPage>
  );
}
