"use client";

import {
  CalendarClock,
  Clock,
  ExternalLink,
  FileCheck2,
  GitCompareArrows,
  GraduationCap,
  Info,
  Languages,
  Link2,
  ListChecks,
  MessagesSquare,
  Mail,
  MapPin,
  UserCheck,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { ReactNode } from "react";
import { LoadError } from "@/components/status/load-error";
import { LockedPanel, LockedTag } from "@/components/plans/locked";
import { Tooth3D } from "./tooth-3d";
import { hasIdpDetails, type FieldKey } from "@/lib/schools/fields";
import {
  formatDate,
  idpDetails,
  idpStatus,
  isUnavailable,
  pageLinks,
  siteName,
  splitList,
} from "@/lib/schools/format";
import {
  forClassLine,
  deadline,
  formatDeadline,
  SOON_DAYS,
} from "@/lib/schools/deadline";
import type { SchoolDetail } from "@/lib/schools/types";
import { BackToList } from "./back-to-list";
import { VisaBadge } from "./badges";
import { SaveButton } from "./save-button";
import { ExternalLinkText, FieldValue, Unavailable } from "./field-value";
import { SchoolAssessments } from "./school-assessments";
import { SchoolBadge } from "./school-badge";
import { SchoolMap } from "./school-map";
import { SchoolReadiness } from "./school-readiness";
import { useSchool } from "./use-school";

const degreeNames: Record<string, string> = {
  DDS: "Doctor of Dental Surgery",
  DMD: "Doctor of Dental Medicine",
};

/** The centred page column used under the full-width banner. */
function Column({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-6 sm:px-8 sm:py-7">
      {children}
    </div>
  );
}

/**
 * Full details for one school, loaded from GET /api/schools/:slug. Every value appears once:
 * identity in the banner, key facts under "Program details", then requirements and sources.
 */
export function SchoolDetails() {
  const { slug } = useParams<{ slug: string }>();
  const state = useSchool(slug);

  if (state.status === "idle" || state.status === "loading") {
    return <SchoolDetailsSkeleton />;
  }
  if (state.status === "locked") {
    const { school } = state;
    return (
      <Column>
        <div className="space-y-4">
          <title>{`${school.name} | DentiVara`}</title>
          <BackToList />
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-ink-950 text-3xl font-semibold">
              {school.name}
            </h1>
            <LockedTag />
          </div>
          <p className="text-ink-700">
            {school.university} · {school.city}, {school.state} ·{" "}
            {school.programType}
          </p>
          <LockedPanel title="Full details are in the paid plans">
            The Free plan shows full details for 5 sample schools. Upgrade to
            see this school&apos;s deadline, tuition, requirements and sources.
          </LockedPanel>
        </div>
      </Column>
    );
  }
  if (state.status === "notFound") {
    return (
      <Column>
        <div className="space-y-4">
          <BackToList />
          <h1 className="font-display text-ink-950 text-3xl font-semibold">
            School not found
          </h1>
          <p className="text-ink-700">
            We couldn&apos;t find that dental school. It may have been renamed
            or removed.
          </p>
        </div>
      </Column>
    );
  }
  if (state.status === "error") {
    return (
      <Column>
        <div className="space-y-4">
          <BackToList />
          <LoadError what="this school" />
        </div>
      </Column>
    );
  }

  const { school } = state;

  return (
    <article>
      <title>{`${school.name} | DentiVara`}</title>
      <Hero school={school} />

      <Column>
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start">
            {/* Right column: Program details (pulled up into the banner), then sources. On
                phones its two cards are placed around the left column (order) instead. */}
            <div className="contents lg:col-start-2 lg:row-start-1 lg:block lg:space-y-6">
              <GlanceCard school={school} />
              <Section
                id="sources"
                title="Address and sources"
                icon={MapPin}
                className="order-3 lg:order-none"
              >
                <Sources school={school} />
              </Section>
            </div>

            {/* Left column: your readiness for this school, then its requirements. */}
            <div className="order-2 min-w-0 space-y-6 lg:order-none lg:col-start-1 lg:row-start-1">
              <SchoolReadiness
                school={{
                  slug: school.slug,
                  deadlineDate: school.deadlineDate,
                  programPage:
                    pageLinks(school.officialProgramPage)[0] ??
                    school.officialWebsite,
                }}
              />
              <Section
                id="requirements"
                title="Admission requirements"
                icon={ListChecks}
              >
                {hasIdpDetails(school) ? (
                  <Requirements school={school} />
                ) : (
                  <div className="text-ink-800 p-5">
                    <FieldValue school={school} field="admissionRequirements" />
                  </div>
                )}
              </Section>
              <Section
                id="assessments"
                title="Interview and assessments"
                icon={MessagesSquare}
              >
                <SchoolAssessments
                  otherRequirements={school.otherRequirements}
                  boardExam={school.boardExam}
                />
              </Section>
            </div>
          </div>

          <p className="text-ink-600 flex gap-2 text-xs leading-relaxed sm:text-sm">
            <Info
              aria-hidden="true"
              className="text-aqua-600 mt-0.5 size-4 shrink-0"
            />
            <span>
              Information gathered from the school&apos;s official website with
              the help of AI tools
              {school.lastChecked
                ? ` and last checked on ${formatDate(school.lastChecked)}`
                : ""}
              . Tuition and deadlines change every year, so always confirm them
              with the school before applying. DentiVara is independent: it is
              not affiliated with or endorsed by {school.university} or any
              other dental school.
            </span>
          </p>
        </div>
      </Column>
    </article>
  );
}

const jumpLinks = [
  { href: "#how-to-apply", label: "How to apply" },
  { href: "#readiness", label: "Your readiness" },
  { href: "#requirements", label: "Requirements" },
  { href: "#assessments", label: "Interview" },
  { href: "#sources", label: "Sources" },
];

/**
 * Full-width banner: who the school is (logo, name, university, location, degree), who can
 * apply, the next deadline, its international program and actions, with a 3D tooth illustration
 * on wide screens and links to the sections below.
 */
function Hero({ school }: { school: SchoolDetail }) {
  const offersIdp = idpStatus(school.internationalDentistProgram) === "yes";
  const programName =
    school.programName || idpDetails(school.internationalDentistProgram);
  return (
    <header className="from-aqua-50 to-aqua-100 border-aqua-100 text-ink-950 relative overflow-hidden border-b bg-gradient-to-br">
      <div
        aria-hidden="true"
        className="absolute top-0 right-[4%] size-[26rem] rounded-full bg-white/60 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-6xl px-5 pt-6 pb-7 sm:px-8 sm:pt-7 sm:pb-8">
        <BackToList />

        {/* Room on the right for the Program details card, which overlaps the banner. */}
        <div className="lg:pr-[23rem]">
          <div className="min-w-0">
            <div className="mt-5 flex items-start gap-4 sm:gap-5">
              <span className="hidden sm:block">
                <SchoolBadge
                  slug={school.slug}
                  university={school.university || school.name}
                  abbreviations={school.abbreviations}
                  size="lg"
                />
              </span>
              <div className="min-w-0">
                <p className="text-aqua-700 text-[11px] font-bold tracking-[0.14em] uppercase">
                  {school.programType} ·{" "}
                  {degreeNames[school.programType] ?? school.programType}
                </p>
                <h1 className="font-display mt-1.5 max-w-3xl text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl">
                  {school.name}
                </h1>
                <p className="text-ink-600 mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px]">
                  <span className="text-ink-950 font-semibold">
                    {school.university}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin
                      aria-hidden="true"
                      className="text-aqua-700 size-4"
                    />
                    {school.city}, {school.state}
                    {school.zipCode ? ` ${school.zipCode}` : ""}
                  </span>
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {school.acceptsInternational === "Yes" ||
                  school.acceptsInternational === "No" ? (
                    <VisaBadge value={school.acceptsInternational} />
                  ) : null}
                  <DeadlineChip value={school.deadlineDate} />
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-5">
              <section
                aria-labelledby="idp-heading"
                className="flex items-start gap-2.5 sm:pl-[84px]"
              >
                <GraduationCap
                  aria-hidden="true"
                  className="text-aqua-700 mt-0.5 size-5 shrink-0"
                />
                <div>
                  <h2
                    id="idp-heading"
                    className="text-aqua-700 text-[11px] font-bold tracking-[0.14em] uppercase"
                  >
                    International Dentist Program
                  </h2>
                  <p className="text-ink-950 mt-0.5 text-[17px] leading-snug font-semibold">
                    {offersIdp ? programName : "Not offered"}
                  </p>
                </div>
              </section>
              <div className="flex flex-wrap gap-3 sm:pl-[84px]">
                <a
                  href={school.officialWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-aqua-700 hover:bg-ink-900 inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2 text-sm font-bold text-white transition-colors"
                >
                  Official website
                  <ExternalLink aria-hidden="true" className="size-4" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
                <SaveButton school={school} variant="hero" />
                <Link
                  href={`/compare?a=${school.slug}`}
                  className="border-ink-200 text-ink-900 hover:bg-ink-100 inline-flex min-h-11 items-center gap-2 rounded-full border bg-white px-5 py-2 text-sm font-semibold transition-colors"
                >
                  <GitCompareArrows aria-hidden="true" className="size-4" />
                  Compare
                </Link>
              </div>
            </div>
            <nav
              aria-label="On this page"
              className="mt-8 flex flex-wrap items-center gap-x-1 gap-y-2 border-aqua-200/70 border-t pt-4 text-sm"
            >
              <span className="text-ink-600 mr-2">Jump to</span>
              {jumpLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-ink-800 hover:text-ink-950 rounded-full px-3 py-1 font-medium transition-colors hover:bg-white/80"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}

/** The next deadline at a glance: "Deadline Jun 1 · every year", "… · 45 days left" or closed. */
function DeadlineChip({ value }: { value: string }) {
  const d = deadline(value);
  if (d.status === "none") return null;
  const soon = d.status === "upcoming" && !d.yearly && d.daysLeft <= SOON_DAYS;
  const detail =
    d.status === "passed"
      ? "closed"
      : d.yearly
        ? "expected, from its yearly date"
        : d.daysLeft === 0
          ? "today"
          : `${d.daysLeft} days left`;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        soon || d.status === "passed"
          ? "bg-coral-100 text-coral-700"
          : "text-ink-800 bg-white"
      }`}
    >
      <CalendarClock aria-hidden="true" className="size-3.5" />
      Deadline {formatDeadline(d)} · {detail}
    </span>
  );
}

/** Which class the deadline is for, worked out from a yearly date too ("May 2028"). */
function ClassStart({ school }: { school: SchoolDetail }) {
  const d = deadline(school.deadlineDate);
  const line = forClassLine(school.classStart, d);
  if (!line) return null;
  return (
    <p className="text-ink-800 mt-1 text-sm font-semibold">
      This deadline is {line.charAt(0).toLowerCase()}
      {line.slice(1)}
    </p>
  );
}

/**
 * "Program details" card: program length, tuition and deadline stacked, with the 3D tooth
 * standing on its top-right corner (wide screens). On wide screens it is pulled up to
 * overlap the banner, with the sources panel continuing below it.
 */
function GlanceCard({ school }: { school: SchoolDetail }) {
  return (
    <section
      aria-labelledby="program-details"
      className="relative z-10 order-1 lg:order-none lg:-mt-60"
    >
      <Tooth3D className="pointer-events-none absolute -top-[8.5rem] -right-6 z-10 hidden w-52 lg:block" />
      <div className="text-ink-950 shadow-lift relative overflow-hidden rounded-2xl bg-white ring-1 ring-white/40">
        <h2
          id="program-details"
          className="border-ink-100 text-ink-950 flex items-center gap-2 border-b px-5 py-3 text-base font-bold tracking-tight sm:px-6"
        >
          <Clock aria-hidden="true" className="text-aqua-600 size-[18px]" />
          Program details
        </h2>
        <dl className="divide-ink-100 divide-y">
          <Fact icon={Clock} label="Program length">
            <Lines text={school.programDuration} />
          </Fact>
          <Fact icon={Wallet} label="Tuition">
            <Tuition text={school.tuitionFees} />
          </Fact>
          <Fact icon={CalendarClock} label="Application deadline">
            <Lines text={school.applicationDeadline} />
            <ClassStart school={school} />
          </Fact>
        </dl>
      </div>
    </section>
  );
}

function Fact({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="px-5 py-4 sm:px-6">
      <dt className="text-ink-600 flex items-center gap-1.5 text-[11px] font-bold tracking-[0.12em] uppercase">
        <Icon aria-hidden="true" className="text-aqua-600 size-3.5" />
        {label}
      </dt>
      <dd className="text-ink-950 mt-1.5 text-[15px] leading-snug font-semibold">
        {children}
      </dd>
    </div>
  );
}

/**
 * Tuition as "<year and what it covers>; <amount line>; ...": the first part is a caption when
 * it has no amount, then one line per amount with the dollar figures in bold.
 */
function Tuition({ text }: { text: string }) {
  if (isUnavailable(text)) return <Unavailable text={text} />;
  const parts = splitList(text);
  const caption = parts[0] && !parts[0].includes("$") ? parts.shift() : null;
  return (
    <div className="font-normal">
      {caption ? (
        <p className="text-ink-600 text-[13px] leading-snug">{caption}</p>
      ) : null}
      <ul className="mt-1 space-y-0.5">
        {parts.map((part, i) => (
          <li key={i} className="text-ink-800 text-sm leading-snug">
            <Amounts text={part} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Shows the dollar amounts in a line in bold. */
function Amounts({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\$[\d,]+(?:\.\d+)?)/).map((piece, i) =>
        i % 2 === 1 ? (
          <strong key={i} className="text-ink-950 font-bold">
            {piece}
          </strong>
        ) : (
          piece
        ),
      )}
    </>
  );
}

/** A value split into lines at its semicolons, e.g. two deadlines. */
function Lines({ text }: { text: string }) {
  if (isUnavailable(text)) return <Unavailable text={text} />;
  const parts = splitList(text);
  return (
    <span className="block">
      {parts.map((part, i) => (
        <span
          key={i}
          className={
            i === 0
              ? "block"
              : "text-ink-600 mt-0.5 block text-[13px] font-normal"
          }
        >
          {part}
        </span>
      ))}
    </span>
  );
}

const requirementItems: { key: FieldKey; label: string; icon: LucideIcon }[] = [
  { key: "boardExam", label: "Board exam", icon: GraduationCap },
  { key: "toeflMinimum", label: "TOEFL", icon: Languages },
  { key: "lettersOfRecommendation", label: "Letters", icon: Mail },
  {
    key: "credentialEvaluation",
    label: "Credential evaluation",
    icon: FileCheck2,
  },
  { key: "whoCanApply", label: "Who can apply", icon: UserCheck },
];

function Requirements({ school }: { school: SchoolDetail }) {
  const other = school.otherRequirements.trim();
  return (
    <dl className="divide-ink-100 divide-y">
      {requirementItems.map(({ key, label, icon: Icon }) => (
        <ReqRow key={key} icon={Icon} label={label}>
          <FieldValue school={school} field={key} />
        </ReqRow>
      ))}
      <ReqRow icon={ListChecks} label="Other">
        {isUnavailable(other) || other === "-" ? (
          <Unavailable text="Not published" />
        ) : (
          <ul className="flex flex-wrap gap-1.5">
            {splitList(other).map((item, i) => (
              <li
                key={i}
                className="bg-sand text-ink-800 rounded-full px-2.5 py-0.5 text-[13px] font-medium"
              >
                {item}
              </li>
            ))}
          </ul>
        )}
      </ReqRow>
    </dl>
  );
}

function ReqRow({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-1 px-5 py-3 sm:grid-cols-[11rem_1fr] sm:gap-4 sm:px-6">
      <dt className="text-ink-900 flex items-center gap-2 text-sm font-bold">
        <Icon aria-hidden="true" className="text-aqua-600 size-4 shrink-0" />
        {label}
      </dt>
      <dd className="text-ink-700 text-[15px] leading-relaxed">{children}</dd>
    </div>
  );
}

function Sources({ school }: { school: SchoolDetail }) {
  const links = pageLinks(school.officialProgramPage);
  const fullAddress = school.address
    ? `${school.address}${school.zipCode ? ` ${school.zipCode}` : ""}`
    : "";
  return (
    <>
      <SchoolMap slug={school.slug} name={school.name} address={fullAddress} />
      <dl className="space-y-4 p-5 text-sm">
        {school.address ? (
          <SourceRow icon={MapPin} label="Address">
            {school.address}
            {school.zipCode ? ` ${school.zipCode}` : ""}
          </SourceRow>
        ) : null}
        {links.length > 0 ? (
          <SourceRow icon={Link2} label="Official pages used">
            <ul>
              {links.map((href) => (
                <li key={href}>
                  <ExternalLinkText href={href} label={pageLabel(href)} />
                </li>
              ))}
            </ul>
          </SourceRow>
        ) : null}
        {school.lastChecked ? (
          <SourceRow icon={CalendarClock} label="Last checked">
            {formatDate(school.lastChecked)}
            {school.howChecked ? (
              <span className="text-ink-600 mt-0.5 block text-xs">
                {school.howChecked}
              </span>
            ) : null}
          </SourceRow>
        ) : null}
      </dl>
    </>
  );
}

function SourceRow({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}) {
  return (
    // dt and dd sit straight in the div, as a list of terms needs; the icon is in the dt.
    <div className="min-w-0">
      <dt className="text-ink-900 relative pl-[26px] font-bold">
        <Icon
          aria-hidden="true"
          className="text-aqua-600 absolute top-0.5 left-0 size-4"
        />
        {label}
      </dt>
      <dd className="text-ink-700 mt-0.5 pl-[26px] leading-relaxed">
        {children}
      </dd>
    </div>
  );
}

/** "https://dental.example.edu/admissions/advanced-standing/" -> "dental.example.edu › advanced standing". */
function pageLabel(href: string): string {
  try {
    const url = new URL(href);
    const last = url.pathname.split("/").filter(Boolean).pop();
    return last
      ? `${siteName(href)} › ${decodeURIComponent(last)
          .replace(/\.(php|html?|shtml|aspx)$/, "")
          .replace(/[-_]+/g, " ")}`
      : siteName(href);
  } catch {
    return href;
  }
}

/** A white card with a bold heading bar. */
function Section({
  id,
  title,
  icon: Icon,
  className,
  children,
}: {
  id: string;
  title: string;
  icon: LucideIcon;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className={`border-ink-100 shadow-soft overflow-hidden rounded-2xl border bg-white ${className ?? ""}`}
    >
      <h2
        id={id}
        className="border-ink-100 text-ink-950 flex items-center gap-2 border-b px-5 py-3.5 text-base font-bold tracking-tight sm:px-6 sm:text-lg"
      >
        <Icon aria-hidden="true" className="text-aqua-600 size-[18px]" />
        {title}
      </h2>
      {children}
    </section>
  );
}

export function SchoolDetailsSkeleton() {
  return (
    <div aria-label="Loading school" className="animate-pulse">
      <div className="from-aqua-50 to-aqua-100 h-72 bg-gradient-to-br" />
      <Column>
        <div className="space-y-6">
          <div className="border-ink-100 h-32 rounded-2xl border bg-white" />
          <div className="border-ink-100 h-80 rounded-2xl border bg-white" />
        </div>
      </Column>
    </div>
  );
}
