"use client";

import {
  ArrowLeftRight,
  BookOpen,
  CalendarClock,
  CalendarDays,
  CalendarRange,
  ClipboardList,
  ExternalLink,
  Languages,
  ListChecks,
  Mail,
  MapPin,
  ScrollText,
  UsersRound,
  type LucideIcon,
  ChevronDown,
  Coins,
  FileText,
  GitCompareArrows,
  Globe,
  GraduationCap,
  Scale,
} from "lucide-react";
import { CampusPicture } from "@/components/illustrations/images";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Notice } from "@/components/auth/notice";
import { LoadError } from "@/components/status/load-error";
import { LockedPanel } from "@/components/plans/locked";
import { buttonClass } from "@/components/ui/button";
import { redirectToLogin } from "@/lib/auth/client";
import { load } from "@/lib/load";
import { comparisonFields, type FieldKey } from "@/lib/schools/fields";
import type { SchoolSummary } from "@/lib/schools/types";
import { SchoolBadge } from "./school-badge";
import { FieldValue } from "./field-value";
import { useSchool, type SchoolState } from "./use-school";

type Pair = { a: string; b: string };

type ListResult = { ok: true; schools: SchoolSummary[] } | { ok: false };

/** Two different schools to compare, or null. */
function pairOrNull(a: string, b: string): Pair | null {
  return a && b && a !== b ? { a, b } : null;
}

/**
 * Pick two schools and compare them side by side. The dropdowns are filled from
 * GET /api/schools and each compared school is loaded from GET /api/schools/:slug.
 */
export function SchoolComparison() {
  const searchParams = useSearchParams();

  const urlA = searchParams.get("a") ?? "";
  const urlB = searchParams.get("b") ?? "";

  const [selectedA, setSelectedA] = useState(urlA);
  const [selectedB, setSelectedB] = useState(urlB);
  // The pair shown in the table; it changes when Compare is pressed or the URL changes.
  const [compared, setCompared] = useState<Pair | null>(() =>
    pairOrNull(urlA, urlB),
  );
  const [list, setList] = useState<ListResult | null>(null);

  // Next.js keeps this page's state when the user navigates away and back (Activity), so
  // arriving with different ?a=&b= (e.g. from the school list's compare bar) must update the
  // selection; state set from the URL on first render alone would show the old pair.
  const urlPair = `${urlA}|${urlB}`;
  const [syncedPair, setSyncedPair] = useState(urlPair);
  if (urlPair !== syncedPair) {
    setSyncedPair(urlPair);
    setSelectedA(urlA);
    setSelectedB(urlB);
    setCompared(pairOrNull(urlA, urlB));
  }

  useEffect(() => {
    const controller = new AbortController();
    load("/api/schools", { signal: controller.signal })
      .then(async (res) => {
        if (res.status === 401) {
          redirectToLogin(); // session expired
          return;
        }
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        const data: { schools: SchoolSummary[] } = await res.json();
        setList({ ok: true, schools: data.schools });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error(error);
        setList({ ok: false });
      });
    return () => controller.abort();
  }, []);

  const schoolA = useSchool(compared?.a ?? null);
  const schoolB = useSchool(compared?.b ?? null);

  const canCompare = Boolean(selectedA && selectedB && selectedA !== selectedB);
  const changedSinceCompare =
    compared !== null && (compared.a !== selectedA || compared.b !== selectedB);

  function compare(event: FormEvent) {
    event.preventDefault();
    if (!canCompare) return;
    setCompared({ a: selectedA, b: selectedB });
    const url = new URL(window.location.href);
    url.searchParams.set("a", selectedA);
    url.searchParams.set("b", selectedB);
    window.history.replaceState(null, "", url);
  }

  function swap() {
    setSelectedA(selectedB);
    setSelectedB(selectedA);
  }

  const schools = list?.ok ? list.schools : [];

  return (
    <div className="space-y-5">
      <form
        onSubmit={compare}
        className="border-ink-100 shadow-soft grid gap-4 rounded-3xl border bg-white p-5 sm:p-6 md:grid-cols-[1fr_auto_1fr_auto] md:items-end"
      >
        <SchoolSelect
          label="School A"
          value={selectedA}
          onChange={setSelectedA}
          schools={schools}
          disabledSlug={selectedB}
          loading={!list}
        />
        <button
          type="button"
          onClick={swap}
          disabled={!selectedA && !selectedB}
          aria-label="Swap schools"
          title="Swap schools"
          className="bg-aqua-50 text-aqua-700 hover:bg-aqua-100 inline-flex size-11 items-center justify-center justify-self-center rounded-full disabled:opacity-40"
        >
          <ArrowLeftRight aria-hidden="true" className="size-4" />
        </button>
        <SchoolSelect
          label="School B"
          value={selectedB}
          onChange={setSelectedB}
          schools={schools}
          disabledSlug={selectedA}
          loading={!list}
        />
        <button
          type="submit"
          disabled={!canCompare}
          className={buttonClass(
            "primary",
            "min-h-11 px-6 py-2 disabled:pointer-events-none disabled:opacity-50",
          )}
        >
          <GitCompareArrows aria-hidden="true" className="size-4" />
          Compare
        </button>
      </form>

      {list && !list.ok && <LoadError what="the school list" />}
      {changedSinceCompare && canCompare && (
        <p className="text-ink-700 text-sm" role="status">
          Selection changed. Press <strong>Compare</strong> to update the table.
        </p>
      )}

      {compared ? (
        <ComparisonTable a={schoolA} b={schoolB} />
      ) : (
        <CompareEmpty
          nameA={schools.find((school) => school.slug === selectedA)?.name}
          nameB={schools.find((school) => school.slug === selectedB)?.name}
        />
      )}
    </div>
  );
}

function SchoolSelect({
  label,
  value,
  onChange,
  schools,
  disabledSlug,
  loading,
}: {
  label: string;
  value: string;
  onChange: (slug: string) => void;
  schools: SchoolSummary[];
  disabledSlug: string;
  loading: boolean;
}) {
  const openSchools = schools.filter((school) => !school.locked);
  const lockedSchools = schools.filter((school) => school.locked);
  return (
    <label className="block min-w-0">
      <span className="text-ink-900 mb-1.5 block text-sm font-semibold">
        {label}
      </span>
      <span className="relative block">
        <GraduationCap
          aria-hidden="true"
          className="text-aqua-600 pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2"
        />
        <ChevronDown
          aria-hidden="true"
          className="text-ink-700 pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2"
        />
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="border-ink-200 text-ink-900 focus:border-aqua-600 min-h-12 w-full appearance-none truncate rounded-xl border bg-white pr-10 pl-11 text-[15px]"
        >
          <option value="">
            {loading ? "Loading schools…" : "Select a school"}
          </option>
          {/* Keep a school from the URL selectable before the list has loaded. */}
          {loading && value && <option value={value}>{value}</option>}
          {/* On the Free plan, its schools come first; the rest follow, marked as paid. */}
          {openSchools.length > 0 && lockedSchools.length > 0 && (
            <optgroup label="Your Free plan schools">
              {[...openSchools]
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((school) => (
                  <option
                    key={school.slug}
                    value={school.slug}
                    disabled={school.slug === disabledSlug}
                  >
                    {school.name}
                  </option>
                ))}
            </optgroup>
          )}
          {/* Grouped by state so each option is just the school name, which keeps the
            closed dropdown short enough for phone screens. */}
          {groupByState(lockedSchools.length > 0 ? lockedSchools : schools).map(
            ([state, group]) => (
              <optgroup
                key={state}
                label={
                  lockedSchools.length > 0 ? `${state} · paid plans` : state
                }
              >
                {group.map((school) => (
                  <option
                    key={school.slug}
                    value={school.slug}
                    disabled={school.slug === disabledSlug || school.locked}
                  >
                    {school.name}
                    {school.locked ? " (paid plans)" : ""}
                  </option>
                ))}
              </optgroup>
            ),
          )}
        </select>
      </span>
    </label>
  );
}

/** [state, schools] pairs, states and schools in alphabetical order. */
function groupByState(schools: SchoolSummary[]): [string, SchoolSummary[]][] {
  const groups = new Map<string, SchoolSummary[]>();
  for (const school of schools) {
    groups.set(school.state, [...(groups.get(school.state) ?? []), school]);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([state, group]) => [
      state,
      group.sort((a, b) => a.name.localeCompare(b.name)),
    ]);
}

function ComparisonTable({ a, b }: { a: SchoolState; b: SchoolState }) {
  if (a.status === "error" || b.status === "error") {
    return <LoadError what="these schools" />;
  }
  if (a.status === "locked" || b.status === "locked") {
    return (
      <LockedPanel title="Compare more schools">
        The Free plan compares its 5 sample schools. Upgrade to compare any
        school.
      </LockedPanel>
    );
  }
  if (a.status === "notFound" || b.status === "notFound") {
    return (
      <Notice tone="error">
        One of the selected schools could not be found. Please choose another.
      </Notice>
    );
  }
  if (a.status !== "ready" || b.status !== "ready") {
    return (
      <div
        aria-label="Loading comparison"
        className="border-ink-100 h-[32rem] animate-pulse rounded-3xl border bg-white"
      />
    );
  }

  const pair = [a.school, b.school];

  return (
    <div className="border-ink-100 shadow-soft overflow-hidden rounded-3xl border bg-white">
      <table className="w-full table-fixed border-collapse text-left">
        <caption className="sr-only">
          Comparison of {a.school.name} and {b.school.name}
        </caption>
        <thead className="from-aqua-50 to-aqua-100 text-ink-950 bg-gradient-to-r">
          <tr>
            <th
              scope="col"
              className="text-ink-600 hidden p-5 text-sm font-semibold sm:table-cell sm:w-48 lg:w-60"
            >
              Attribute
            </th>
            {pair.map((school) => (
              <th
                key={school.slug}
                scope="col"
                className="p-3 align-top sm:p-5"
              >
                <div className="flex items-start gap-3">
                  <span className="hidden shrink-0 sm:block">
                    <SchoolBadge
                      slug={school.slug}
                      university={school.university || school.name}
                      abbreviations={school.abbreviations}
                    />
                  </span>
                  <div className="min-w-0">
                    <span className="bg-aqua-700 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide text-white">
                      {school.programType}
                    </span>
                    <Link
                      href={`/schools/${school.slug}`}
                      className="mt-2 block text-[15px] leading-snug font-semibold underline-offset-2 hover:text-aqua-700 hover:underline sm:text-lg"
                    >
                      {school.name}
                    </Link>
                    <span className="text-ink-600 mt-1 block text-xs font-normal sm:text-sm">
                      {school.university}
                    </span>
                  </div>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        {comparisonFields(pair).map((field) => (
          <tbody
            key={field.key}
            className="border-ink-100 border-t even:bg-[#f7fbfe]"
          >
            {/* On narrow screens the attribute name sits above the two values. */}
            <tr className="sm:hidden">
              <th
                scope="colgroup"
                colSpan={2}
                className="text-aqua-700 bg-[#eef4f8] px-3 pt-3 pb-1.5 text-xs font-semibold tracking-wide uppercase"
              >
                <span className="inline-flex items-center gap-1.5">
                  <FieldIcon field={field.key} className="size-3.5" />
                  {field.label}
                </span>
              </th>
            </tr>
            <tr>
              <th
                scope="row"
                className="text-ink-800 hidden bg-[#f1f8fd] p-5 align-top text-sm font-semibold sm:table-cell"
              >
                <span className="flex items-start gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#e3f3fd] to-[#c4e6fa]">
                    <FieldIcon
                      field={field.key}
                      className="text-aqua-700 size-4"
                    />
                  </span>
                  <span className="pt-1.5">{field.label}</span>
                </span>
              </th>
              {pair.map((school) => (
                <td
                  key={school.slug}
                  className="text-ink-900 p-3 align-top text-sm leading-relaxed break-words sm:p-5 sm:text-[15px]"
                >
                  <FieldValue school={school} field={field.key} />
                </td>
              ))}
            </tr>
          </tbody>
        ))}
      </table>
    </div>
  );
}

const COMPARED = [
  { icon: GraduationCap, label: "Programs", note: "DDS and DMD" },
  { icon: Coins, label: "Tuition", note: "and costs" },
  { icon: CalendarDays, label: "Deadlines", note: "and timeline" },
  { icon: FileText, label: "Requirements", note: "for admission" },
  { icon: Globe, label: "International", note: "dentist pathways" },
];

/** Before comparing: the two picks so far, and what the comparison will show. */
function CompareEmpty({ nameA, nameB }: { nameA?: string; nameB?: string }) {
  return (
    <div className="border-ink-100 rounded-3xl border bg-white/80 p-4 shadow-[0_16px_40px_-24px_rgb(11_53_80/0.5)] sm:p-6">
      <div className="relative grid gap-4 sm:grid-cols-2 sm:gap-10">
        {[
          { label: "School A", name: nameA, id: "cmp-a" },
          { label: "School B", name: nameB, id: "cmp-b" },
        ].map((pick) => (
          <div
            key={pick.id}
            className="rounded-2xl bg-gradient-to-b from-[#e6f4fd] to-white px-4 pt-4 pb-5 text-center"
          >
            <CampusPicture className="mx-auto w-full max-w-72 drop-shadow-[0_12px_18px_rgba(11,61,53,0.2)]" />
            <div className="border-aqua-300 mx-auto mt-3 max-w-xs rounded-xl border border-dashed bg-white/80 px-4 py-3">
              <p className="text-ink-950 font-semibold">{pick.label}</p>
              <p className="text-ink-600 truncate text-sm">
                {pick.name ?? "Not selected"}
              </p>
            </div>
          </div>
        ))}
        <span
          aria-hidden="true"
          className="border-aqua-100 text-aqua-700 absolute top-1/2 left-1/2 hidden size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border bg-white shadow-md sm:grid"
        >
          <Scale className="size-5" />
        </span>
      </div>
      <p className="font-display text-ink-950 mx-auto mt-6 max-w-xl text-center text-lg leading-snug sm:text-xl">
        Choose two different schools and press{" "}
        <span className="bg-aqua-100 text-aqua-700 rounded-lg px-2 font-semibold">
          Compare
        </span>{" "}
        to see them side by side.
      </p>
      <ul
        aria-label="What the comparison shows"
        className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5"
      >
        {COMPARED.map((item) => {
          const Icon = item.icon;
          return (
            <li
              key={item.label}
              className="border-ink-100 flex flex-col items-center rounded-2xl border bg-white px-3 py-3 text-center"
            >
              <Icon aria-hidden="true" className="text-aqua-600 size-6" />
              <span className="text-ink-900 mt-1.5 text-sm font-semibold">
                {item.label}
              </span>
              <span className="text-ink-600 text-xs">{item.note}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const FIELD_ICONS: Partial<Record<FieldKey, LucideIcon>> = {
  location: MapPin,
  programType: GraduationCap,
  programDuration: CalendarRange,
  tuitionFees: Coins,
  applicationDeadline: CalendarClock,
  admissionRequirements: ClipboardList,
  boardExam: BookOpen,
  toeflMinimum: Languages,
  lettersOfRecommendation: Mail,
  credentialEvaluation: ScrollText,
  whoCanApply: UsersRound,
  otherRequirements: ListChecks,
  internationalDentistProgram: Globe,
  officialWebsite: ExternalLink,
};

function FieldIcon({
  field,
  className,
}: {
  field: FieldKey;
  className: string;
}) {
  const Icon = FIELD_ICONS[field] ?? FileText;
  return <Icon aria-hidden="true" className={className} />;
}
