"use client";

import {
  CalendarClock,
  ChevronDown,
  Funnel,
  GraduationCap,
  MapPin,
  Search,
  SlidersHorizontal,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ToothMirrorArt } from "@/components/illustrations/images";
import { LoadError } from "@/components/status/load-error";
import { redirectToLogin } from "@/lib/auth/client";
import { load } from "@/lib/load";
import { deadline } from "@/lib/schools/deadline";
import type { SchoolSummary } from "@/lib/schools/types";
import { rememberListUrl } from "./back-to-list";
import { CompareBar } from "./compare-bar";
import { useCompareSelection } from "./compare-selection";
import { Pagination } from "./pagination";
import { SchoolCard } from "./school-card";
import { UpgradeLink } from "@/components/plans/locked";
import { useFreeLimits } from "@/components/plans/use-plan";
import { FREE_LIMITS } from "@/content/plans";

type Result =
  | { key: string; ok: true; schools: SchoolSummary[]; states: string[] }
  | { key: string; ok: false };

const SEARCH_DELAY_MS = 250;
// "intl" (every school in the data has a program) and "sort" (now part of the deadline filter)
// are no longer offered, but are cleared from old links.
const FILTER_PARAMS = [
  "q",
  "state",
  "visa",
  "due",
  "program",
  "sort",
  "intl",
] as const;

const PROGRAM_OPTIONS = [
  { value: "", label: "All" },
  { value: "DMD", label: "DMD" },
  { value: "DDS", label: "DDS" },
];

const VISA_OPTIONS = [
  { value: "", label: "Any applicant" },
  { value: "yes", label: "Open to international applicants" },
  { value: "no", label: "US citizens & permanent residents only" },
];
const DUE_OPTIONS = [
  { value: "", label: "Any time" },
  { value: "30", label: "Within 30 days" },
  { value: "90", label: "Within 3 months" },
  { value: "180", label: "Within 6 months" },
  { value: "365", label: "Within 12 months" },
];

/** A URL value if it is one of the options, otherwise the default (""). */
function optionFromUrl(value: string | null, options: { value: string }[]) {
  return options.some((o) => o.value === value) ? (value as string) : "";
}
/** Schools shown per page of the list. */
export const PAGE_SIZE = 6;

function pageFromUrl(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

/**
 * Searchable, filterable school grid. Data comes from GET /api/schools; the filters live in the
 * URL so returning from a school's detail page restores the same list. Up to two schools can be
 * picked for comparison straight from the cards.
 */
export function SchoolBrowser() {
  const searchParams = useSearchParams();
  const limited = useFreeLimits();

  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [debouncedQuery, setDebouncedQuery] = useState(query);
  const [state, setState] = useState(() => searchParams.get("state") ?? "");
  const [visa, setVisa] = useState(() =>
    optionFromUrl(searchParams.get("visa"), VISA_OPTIONS),
  );
  const [due, setDue] = useState(() =>
    optionFromUrl(searchParams.get("due"), DUE_OPTIONS),
  );
  const [program, setProgram] = useState(() =>
    optionFromUrl(searchParams.get("program"), PROGRAM_OPTIONS),
  );
  const [page, setPage] = useState(() => pageFromUrl(searchParams.get("page")));
  const listTop = useRef<HTMLDivElement>(null);
  const [result, setResult] = useState<Result | null>(null);
  // Remembered across filter changes so the state dropdown keeps its options while loading.
  const [states, setStates] = useState<string[]>([]);
  const comparison = useCompareSelection();
  // State, who can apply and deadline fold away on small screens (always shown on wide
  // ones). They start open when the link already sets one of them.
  const [filtersOpen, setFiltersOpen] = useState(() =>
    ["state", "visa", "due", "program"].some((name) => searchParams.get(name)),
  );

  useEffect(() => {
    const timer = setTimeout(
      () => setDebouncedQuery(query.trim()),
      SEARCH_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [query]);

  const params = new URLSearchParams();
  if (debouncedQuery) params.set("q", debouncedQuery);
  if (state) params.set("state", state);
  if (visa) params.set("visa", visa);
  // The server filters by these; the deadline window uses the viewer's date, so it runs here.
  const key = params.toString();
  const urlParams = new URLSearchParams(params);
  if (due) urlParams.set("due", due);
  if (program) urlParams.set("program", program);
  const urlKey = urlParams.toString();

  // The program (DDS or DMD) is filtered here too.
  const visible = result?.ok
    ? withinDeadline(result.schools, due).filter(
        (school) => !program || school.programType === program,
      )
    : [];

  // Pages past the end (e.g. after filtering) show the last page instead.
  const totalPages = result?.ok
    ? Math.max(1, Math.ceil(visible.length / PAGE_SIZE))
    : 1;
  const currentPage = result?.ok ? Math.min(page, totalPages) : page;

  useEffect(() => {
    // Update the address bar without a server round trip.
    const url = new URL(window.location.href);
    for (const name of [...FILTER_PARAMS, "page"]) {
      url.searchParams.delete(name);
    }
    for (const [name, value] of new URLSearchParams(urlKey)) {
      url.searchParams.set(name, value);
    }
    if (currentPage > 1) url.searchParams.set("page", String(currentPage));
    window.history.replaceState(null, "", url);
    rememberListUrl(url.pathname + url.search);
  }, [urlKey, currentPage]);

  useEffect(() => {
    const controller = new AbortController();
    load(`/api/schools${key ? `?${key}` : ""}`, { signal: controller.signal })
      .then(async (res) => {
        if (res.status === 401) {
          redirectToLogin(); // session expired
          return;
        }
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        const data: { schools: SchoolSummary[]; states: string[] } =
          await res.json();
        setStates(data.states);
        setResult({ key, ok: true, ...data });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error(error);
        setResult({ key, ok: false });
      });
    return () => controller.abort();
  }, [key]);

  const loading = result?.key !== key;
  const foldedFilters = [state, visa, due, program].filter(Boolean).length;
  const filtered = Boolean(query) || foldedFilters > 0;

  function clearFilters() {
    setQuery("");
    setDebouncedQuery("");
    setState("");
    setVisa("");
    setDue("");
    setProgram("");
    setPage(1);
  }

  /** Changing any filter starts again from page 1. */
  function change(setter: (value: string) => void) {
    return (value: string) => {
      setter(value);
      setPage(1);
    };
  }

  function goToPage(next: number) {
    setPage(next);
    listTop.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const pageSchools = visible.slice(pageStart, pageStart + PAGE_SIZE);

  return (
    <section
      aria-labelledby="schools-heading"
      // Room for the compare bar so it never covers the last row of cards.
      className={`grid gap-5 lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:items-start ${
        comparison.items.length ? "pb-32 sm:pb-24" : ""
      }`}
    >
      <form
        role="search"
        aria-label="Filter schools"
        onSubmit={(e) => e.preventDefault()}
        className="border-ink-100 divide-ink-100 shadow-soft divide-y overflow-hidden rounded-2xl border bg-white lg:sticky lg:top-6"
      >
        <div className="bg-aqua-50/70 flex min-h-14 items-center justify-between px-4">
          <p className="text-ink-950 flex items-center gap-2 text-base font-semibold">
            <Funnel aria-hidden="true" className="text-aqua-700 size-5" />
            Filters
          </p>
          {filtered && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-aqua-700 hover:text-ink-900 inline-flex items-center gap-1 text-xs font-semibold"
            >
              <X aria-hidden="true" className="size-3.5" />
              Clear filters
            </button>
          )}
        </div>

        {/* Small screens: the other filters fold away behind this button. */}
        <div className="lg:hidden">
          <button
            type="button"
            onClick={() => setFiltersOpen((open) => !open)}
            aria-expanded={filtersOpen}
            aria-controls="more-filters"
            className="text-ink-900 flex min-h-12 w-full items-center justify-between px-4 text-sm font-semibold"
          >
            <span className="inline-flex items-center gap-2">
              <SlidersHorizontal aria-hidden="true" className="size-4" />
              More filters
              {foldedFilters > 0 && (
                <span className="bg-aqua-700 rounded-full px-2 py-0.5 text-xs text-white">
                  {foldedFilters}
                </span>
              )}
            </span>
            <ChevronDown
              aria-hidden="true"
              className={`size-4 transition-transform ${filtersOpen ? "rotate-180" : ""}`}
            />
          </button>
        </div>

        <div
          id="more-filters"
          className={`divide-ink-100 divide-y lg:block ${filtersOpen ? "block" : "hidden"}`}
        >
          <fieldset className="p-4">
            <legend className={`${groupLabelClass} float-left w-full`}>
              <GraduationCap aria-hidden="true" className={groupIconClass} />
              Program
            </legend>
            <div className="clear-left flex gap-2">
              {PROGRAM_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  className="border-ink-200 text-ink-800 hover:border-aqua-500 has-[:checked]:border-aqua-700 has-[:checked]:bg-aqua-700 has-[:focus-visible]:ring-aqua-500 inline-flex min-h-9 cursor-pointer items-center rounded-full border bg-white px-4 text-sm font-semibold has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-offset-2"
                >
                  <input
                    type="radio"
                    name="program"
                    value={option.value}
                    checked={program === option.value}
                    onChange={() => change(setProgram)(option.value)}
                    className="sr-only"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="p-4">
            <label htmlFor="school-state" className={groupLabelClass}>
              <MapPin aria-hidden="true" className={groupIconClass} />
              State
            </label>
            <select
              id="school-state"
              value={state}
              onChange={(e) => {
                setState(e.target.value);
                setPage(1);
              }}
              className={`${fieldClass} px-3`}
            >
              <option value="">All states</option>
              {/* Keep a state from the URL selectable before the list has loaded. */}
              {(states.length ? states : state ? [state] : []).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <RadioGroup
            name="visa"
            label="Who can apply"
            icon={UsersRound}
            value={visa}
            options={VISA_OPTIONS}
            onChange={change(setVisa)}
          />
          <RadioGroup
            name="due"
            label="Deadline"
            icon={CalendarClock}
            value={due}
            options={DUE_OPTIONS}
            onChange={change(setDue)}
          />
        </div>
        <div aria-hidden="true" className="hidden px-4 pt-2 pb-4 lg:block">
          <ToothMirrorArt className="mx-auto w-44" />
        </div>
      </form>

      <div className="min-w-0 space-y-4">
        <div className="relative">
          <label htmlFor="school-search" className="sr-only">
            Search schools
          </label>
          <Search
            aria-hidden="true"
            className="text-ink-600 pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2"
          />
          <input
            id="school-search"
            type="search"
            // Same limit as the API (backend/src/schools/queries.ts).
            maxLength={100}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, abbreviation or city…"
            className="border-ink-100 text-ink-900 placeholder:text-ink-600 focus:border-aqua-500 focus:ring-aqua-100 min-h-13 w-full rounded-2xl border bg-white pr-4 pl-12 text-[15px] shadow-[0_10px_28px_-18px_rgb(11_53_80/0.45)] focus:ring-4 focus:outline-none"
          />
        </div>
        <div ref={listTop} className="scroll-mt-24">
          <h2
            id="schools-heading"
            className="font-display text-ink-950 text-2xl font-semibold tracking-tight"
            aria-live="polite"
          >
            {result?.ok
              ? `${visible.length} ${visible.length === 1 ? "school" : "schools"}`
              : "Dental schools"}
            {result?.ok && totalPages > 1 && (
              <span className="text-ink-600 ml-2 font-sans text-sm font-normal">
                Showing {pageStart + 1}–{pageStart + pageSchools.length}
              </span>
            )}
            {loading && result && (
              <span className="text-ink-600 ml-2 font-sans text-sm font-normal">
                Updating…
              </span>
            )}
          </h2>
        </div>

        {limited && (
          <div className="mb-3 flex flex-wrap items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
            <p className="text-ink-900 flex-1 text-sm">
              <strong>Free plan:</strong> full details for {FREE_LIMITS.schools}{" "}
              sample schools, {FREE_LIMITS.saved} saved and{" "}
              {FREE_LIMITS.tracked} tracked. Upgrade to see every school.
            </p>
            <UpgradeLink />
          </div>
        )}
        {!result ? (
          <SchoolGridSkeleton />
        ) : !result.ok ? (
          <LoadError what="dental schools" />
        ) : visible.length === 0 ? (
          <p className="border-ink-200 text-ink-700 rounded-xl border border-dashed bg-white p-8 text-center">
            No schools match these filters.
          </p>
        ) : (
          <ul className={`space-y-3 ${loading ? "opacity-60" : ""}`}>
            {pageSchools.map((school) => (
              <SchoolCard
                key={school.slug}
                school={school}
                compare={{
                  selected: comparison.has(school.slug),
                  selectionFull: comparison.isFull,
                  onToggle: () =>
                    comparison.toggle({ slug: school.slug, name: school.name }),
                }}
              />
            ))}
          </ul>
        )}

        {result?.ok && (
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onChange={goToPage}
          />
        )}
      </div>

      <CompareBar
        items={comparison.items}
        onRemove={comparison.remove}
        onClear={comparison.clear}
      />
    </section>
  );
}

const groupLabelClass =
  "text-ink-950 mb-2 flex items-center gap-2 text-sm font-semibold";
const groupIconClass = "text-aqua-700 size-[18px] shrink-0";
const fieldClass =
  "border-ink-200 text-ink-900 placeholder:text-ink-600 focus:border-aqua-600 min-h-11 w-full rounded-xl border bg-white text-sm";

/** A single-choice filter shown as a list of radio buttons in the sidebar. */
function RadioGroup({
  name,
  label,
  icon: Icon,
  value,
  options,
  onChange,
}: {
  name: string;
  label: string;
  icon: LucideIcon;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <fieldset className="p-4">
      <legend className={`${groupLabelClass} float-left w-full`}>
        <Icon aria-hidden="true" className={groupIconClass} />
        {label}
      </legend>
      <div className="clear-left space-y-0.5">
        {options.map((option) => (
          <label
            key={option.value}
            className="text-ink-800 hover:bg-enamel -mx-2 flex cursor-pointer items-start gap-2.5 rounded-md px-2 py-1.5 text-sm leading-snug"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="accent-aqua-700 mt-0.5 size-4 shrink-0"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * The deadline filter. With no window ("") every school is kept in its A–Z order. With a window
 * ("30" = within 30 days) only schools whose next deadline falls inside it are kept, soonest
 * first; passed and unpublished deadlines are left out.
 */
export function withinDeadline(
  schools: SchoolSummary[],
  due: string,
  today: Date = new Date(),
): SchoolSummary[] {
  if (!due) return schools;
  const days = Number(due);
  return (
    schools
      .flatMap((school) => {
        const d = deadline(school.deadlineDate, today);
        return d.status === "upcoming" && d.daysLeft <= days
          ? [{ school, daysLeft: d.daysLeft }]
          : [];
      })
      // Array.prototype.sort is stable, so schools with the same date stay in A–Z order.
      .sort((a, b) => a.daysLeft - b.daysLeft)
      .map((s) => s.school)
  );
}

export function SchoolGridSkeleton() {
  return (
    <ul aria-label="Loading schools" className="space-y-3">
      {Array.from({ length: 4 }, (_, i) => (
        <li
          key={i}
          className="border-ink-100 h-48 animate-pulse rounded-xl border bg-white"
        />
      ))}
    </ul>
  );
}
