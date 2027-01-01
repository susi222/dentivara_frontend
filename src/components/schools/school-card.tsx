import {
  ArrowUpRight,
  CalendarClock,
  CalendarRange,
  Check,
  Coins,
  GitCompareArrows,
  MapPin,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { CampusArt } from "@/components/illustrations/hero-art";
import { LockedTag, UpgradeLink } from "@/components/plans/locked";
import type { ReactNode } from "react";
import {
  deadline,
  type Deadline,
  forClassTag,
  formatDeadline,
  SOON_DAYS,
} from "@/lib/schools/deadline";
import {
  firstPart,
  idpStatus,
  isUnavailable,
  tuitionHeadline,
} from "@/lib/schools/format";
import type { SchoolSummary } from "@/lib/schools/types";
import { IdpBadge, ProgramTypeBadge, VisaBadge } from "./badges";
import { SaveButton } from "./save-button";
import { SchoolBadge } from "./school-badge";

type CompareProps = {
  /** This school is in the comparison selection. */
  selected: boolean;
  /** Two other schools are already selected. */
  selectionFull: boolean;
  onToggle: () => void;
};

/**
 * One school as a full-width row: logo (or initials) badge, name and location, then program length,
 * tuition and deadline, with Save and Compare buttons. The school name is a link stretched over
 * the whole row, so the row opens the details page while the buttons stay separately clickable.
 */
export function SchoolCard({
  school,
  compare,
}: {
  school: SchoolSummary;
  compare: CompareProps;
}) {
  const { selected, selectionFull, onToggle } = compare;
  if (school.locked) return <LockedSchoolCard school={school} />;
  return (
    <li
      data-testid="school-card"
      className={`group shadow-soft relative overflow-hidden rounded-2xl border bg-white bg-[radial-gradient(ellipse_at_top_right,var(--color-aqua-50),transparent_45%)] p-4 transition-all duration-200 hover:shadow-[0_14px_34px_-16px_rgb(11_31_51/0.35)] sm:p-5 ${
        selected
          ? "border-aqua-600 ring-aqua-600 ring-1"
          : "border-ink-100 hover:border-aqua-300"
      }`}
    >
      {/* A campus drawing fading in at the top right (wider screens) */}
      <CampusArt
        id={`campus-${school.slug}`}
        className="pointer-events-none absolute top-2 right-2 hidden h-20 w-auto [mask-image:linear-gradient(to_left,black_55%,transparent)] opacity-90 sm:block"
      />
      <div className="flex items-start gap-4">
        <SchoolBadge
          slug={school.slug}
          university={school.university || school.name}
          abbreviations={school.abbreviations}
        />
        <div className="min-w-0 flex-1">
          <div className="space-y-2.5">
            <div className="min-w-0 sm:pr-44">
              <h2 className="text-ink-950 text-lg leading-snug font-semibold tracking-tight">
                <Link
                  href={`/schools/${school.slug}`}
                  className="after:absolute after:inset-0 after:rounded-2xl"
                >
                  {school.name}
                </Link>
              </h2>
              <p className="text-ink-600 mt-0.5 flex flex-wrap items-center gap-x-1.5 text-sm">
                <span>{school.university}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin aria-hidden="true" className="size-3.5" />
                  {school.city}, {school.state}
                </span>
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <ProgramTypeBadge type={school.programType} />
              <VisaBadge value={school.acceptsInternational} />
              {idpStatus(school.internationalDentistProgram) ===
              "yes" ? null : (
                <IdpBadge value={school.internationalDentistProgram} />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Indented under the name on wider screens; full width on phones. */}
      <div className="sm:pl-[60px]">
        <dl className="sm:divide-ink-100 mt-3 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3 sm:gap-x-0 sm:divide-x">
          <Fact label="Duration" icon={CalendarRange}>
            {isUnavailable(school.programDuration) ? (
              <Muted>Not published</Muted>
            ) : (
              firstPart(school.programDuration)
            )}
          </Fact>
          <Fact label="Tuition" icon={Coins}>
            <TuitionSummary text={school.tuitionFees} />
          </Fact>
          <Fact label="Deadline" icon={CalendarClock}>
            <DeadlineSummary
              value={school.deadlineDate}
              classStart={school.classStart}
            />
          </Fact>
        </dl>

        <div className="border-ink-100 mt-3 flex flex-wrap items-center justify-between gap-3 border-t pt-3">
          <span
            aria-hidden="true"
            className="text-aqua-700 inline-flex items-center gap-1 text-sm font-semibold underline-offset-4 group-hover:underline"
          >
            View details
            <ArrowUpRight className="size-4" />
          </span>
          {/* Above the stretched link, so they act instead of opening the details page. */}
          <div className="flex items-center gap-2">
            <SaveButton school={school} variant="outline" />
            <button
              type="button"
              onClick={onToggle}
              aria-pressed={selected}
              aria-label={`Compare ${school.name}`}
              disabled={!selected && selectionFull}
              title={
                !selected && selectionFull
                  ? "You can compare two schools at a time"
                  : undefined
              }
              className={`relative z-10 inline-flex min-h-11 items-center sm:min-h-10 gap-1.5 rounded-xl border px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                selected
                  ? "border-aqua-700 bg-aqua-700 text-white"
                  : "border-aqua-700/60 text-ink-900 hover:bg-aqua-50 bg-white"
              }`}
            >
              {selected ? (
                <Check aria-hidden="true" className="size-4" strokeWidth={3} />
              ) : (
                <GitCompareArrows aria-hidden="true" className="size-4" />
              )}
              Compare
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}

/**
 * A school the Free plan doesn't show in full: its name and place, with the facts blurred and an
 * Upgrade link (the server sent no details for it).
 */
function LockedSchoolCard({ school }: { school: SchoolSummary }) {
  return (
    <li
      data-testid="school-card"
      data-locked=""
      className="border-ink-100 shadow-soft relative overflow-hidden rounded-2xl border bg-white p-4 sm:p-5"
    >
      <div className="flex items-start gap-4">
        <SchoolBadge
          slug={school.slug}
          university={school.university || school.name}
          abbreviations={school.abbreviations}
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-ink-950 text-lg leading-snug font-semibold tracking-tight">
                {school.name}
              </h2>
              <p className="text-ink-600 mt-0.5 flex flex-wrap items-center gap-x-1.5 text-sm">
                <span>{school.university}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin aria-hidden="true" className="size-3.5" />
                  {school.city}, {school.state}
                </span>
              </p>
            </div>
            <LockedTag />
          </div>
        </div>
      </div>
      <div className="sm:pl-[60px]">
        <div
          aria-hidden="true"
          className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 blur-[3px] select-none sm:grid-cols-3"
        >
          {["Duration", "Tuition", "Deadline"].map((label) => (
            <div key={label}>
              <p className="text-ink-600 text-xs font-medium">{label}</p>
              <p className="bg-ink-100 mt-1.5 h-4 w-24 rounded-full" />
            </div>
          ))}
        </div>
        <div className="border-ink-100 mt-3 flex flex-wrap items-center justify-between gap-3 border-t pt-3">
          <p className="text-ink-700 text-sm">
            Duration, tuition and deadline are in the paid plans.
          </p>
          <div className="flex items-center gap-2">
            {/* Still there to remove a school saved before the plan ended. */}
            <SaveButton school={school} variant="outline" />
            <UpgradeLink />
          </div>
        </div>
      </div>
    </li>
  );
}

/** A labelled fact in the row, with its icon: duration, tuition or deadline. */
function Fact({
  label,
  icon: Icon,
  children,
}: {
  label: string;
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    // dt and dd sit straight in the div (as a list of terms needs); the icon is in the dt,
    // placed in the left gutter. Clicks pass through the dt (positioned, so it would otherwise
    // cover the card's link) to open the school.
    <div className="min-w-0 sm:px-5 sm:first:pl-0">
      <dt className="text-ink-600 pointer-events-none relative pl-7 text-xs font-medium">
        <Icon
          aria-hidden="true"
          className="text-aqua-600 absolute top-0.5 left-0 size-[18px]"
        />
        {label}
      </dt>
      <dd className="text-ink-950 mt-0.5 pl-7 text-[15px] font-semibold">
        {children}
      </dd>
    </div>
  );
}

function Muted({ children }: { children: ReactNode }) {
  return <span className="text-ink-600 font-normal">{children}</span>;
}

function TuitionSummary({ text }: { text: string }) {
  const tuition = tuitionHeadline(text);
  if (!tuition) return <Muted>Not published</Muted>;
  return (
    <>
      <span className="tabular-nums">{tuition.amount}</span>
      {tuition.note ? (
        // What the amount covers (a semester, 6 months, a year): wraps onto a second line on
        // narrow phones rather than being cut off, so prices that cover different periods
        // don't look alike (QA responsiveness report, Dec 2026).
        <span
          className="text-ink-700 line-clamp-2 block text-xs font-medium"
          title={text}
        >
          {tuition.note}
        </span>
      ) : null}
    </>
  );
}

/** Which class the deadline is for, short enough for the card: "For Jan 2027 class". */
function ForClass({ classStart, d }: { classStart?: string; d: Deadline }) {
  const tag = forClassTag(classStart, d);
  if (!tag) return null;
  return (
    <span className="text-ink-800 block text-xs font-semibold">{tag}</span>
  );
}

function DeadlineSummary({
  value,
  classStart,
}: {
  value: string;
  classStart?: string;
}) {
  const d = deadline(value);
  if (d.status === "none") return <Muted>Not published</Muted>;
  if (d.status === "passed") {
    return (
      <>
        <span className="text-ink-700">{formatDeadline(d)}</span>
        <span className="text-coral-700 block text-xs font-semibold">
          Closed
        </span>
        <ForClass classStart={classStart} d={d} />
      </>
    );
  }
  return (
    <>
      {formatDeadline(d)}
      <span
        className={`block text-xs ${
          d.daysLeft <= SOON_DAYS
            ? "text-coral-700 font-semibold"
            : "text-ink-600 font-normal"
        }`}
      >
        {d.yearly
          ? "Expected (yearly date)"
          : d.daysLeft === 0
            ? "Today"
            : `${d.daysLeft} days left`}
      </span>
      <ForClass classStart={classStart} d={d} />
    </>
  );
}
