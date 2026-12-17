import type { Metadata } from "next";
import Link from "next/link";
import {
  Email,
  LegalPage,
  LegalSection,
  legalSections,
} from "@/components/legal/legal-page";
import { legal } from "@/content/legal";
import { siteConfig } from "@/content/site";

export const metadata: Metadata = {
  title: "About us",
  description:
    "Who runs DentiVara, what it does for internationally trained dentists, where its school information comes from, and how to contact us.",
  alternates: { canonical: "/about" },
};

/*
 * About: who runs DentiVara and how to reach them, so applicants (and anyone checking the
 * site) can see who is behind it. The operator's name and address come from
 * src/content/legal.ts and show "[…]" until they are filled in there.
 */
const s = legalSections({
  "who-we-are": "Who runs DentiVara",
  "what-we-do": "What DentiVara does",
  "what-we-dont": "What DentiVara does not do",
  "school-information": "Where our school information comes from",
  contact: "Contact us",
});

const link = "text-aqua-700 font-semibold underline underline-offset-2";

export default function AboutPage() {
  return (
    <LegalPage
      title="About us"
      showUpdated={false}
      intro={<p>{siteConfig.description}</p>}
      summary={[
        <>
          DentiVara is run by <strong>{legal.operator}</strong>.
        </>,
        <>
          It is an <strong>independent planning tool</strong>. It is not
          affiliated with ADEA, CAAPID or any dental school.
        </>,
        <>
          School information comes from each school&apos;s{" "}
          <strong>official website</strong>, and every school page links to its
          sources.
        </>,
        <>
          <strong>No admission is guaranteed.</strong> Schools make every
          admissions decision.
        </>,
      ]}
      sections={s}
      other={{ href: "/terms", label: "Terms of Service" }}
    >
      <LegalSection {...s["who-we-are"]}>
        <p>
          DentiVara is run by <strong>{legal.operator}</strong>.
        </p>
        <p>
          Postal address: <strong>{legal.address}</strong>
        </p>
        <p>
          &ldquo;{siteConfig.name}&rdquo; is the name of the website and app.
        </p>
      </LegalSection>

      <LegalSection {...s["what-we-do"]}>
        <p>
          DentiVara helps internationally trained dentists plan their path to
          advanced-standing DDS and DMD programs in the United States:
        </p>
        <ul>
          <li>
            A readiness checklist for the main requirements: board exams, TOEFL,
            credential evaluation, documents and CAAPID.
          </li>
          <li>
            Information about each school&apos;s program, requirements,
            deadlines and costs, with links to the official pages.
          </li>
          <li>
            Saving and comparing schools, and tracking each application step by
            step.
          </li>
          <li>Checklists to prepare for interviews and bench tests.</li>
        </ul>
      </LegalSection>

      <LegalSection {...s["what-we-dont"]}>
        <ul>
          <li>
            We do not apply to schools for you, and we are not part of the ADEA
            CAAPID application service.
          </li>
          <li>
            We do not decide admissions, and your readiness percentage is not
            your chance of admission.
          </li>
          <li>
            We do not give legal, immigration or professional advice. For visa
            or licensing questions, ask a qualified adviser.
          </li>
        </ul>
      </LegalSection>

      <LegalSection {...s["school-information"]}>
        <p>
          We collect each school&apos;s details from its official website and
          record when we last checked them. Schools change their requirements,
          deadlines and fees, so{" "}
          <strong>
            always confirm them on the school&apos;s official website
          </strong>{" "}
          before you apply. If you spot something out of date, please tell us.
        </p>
      </LegalSection>

      <LegalSection {...s.contact}>
        <p>
          For questions, help with your account or corrections to school
          information, email <Email address={legal.supportEmail} />.
        </p>
        <p>
          For anything about your personal information, see our{" "}
          <Link href="/privacy" className={link}>
            Privacy Policy
          </Link>{" "}
          or email <Email address={legal.privacyEmail} />.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
