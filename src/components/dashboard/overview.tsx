"use client";

import {
  AlarmClock,
  CalendarCheck2,
  CalendarClock,
  Check,
  ChevronDown,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { LoadError } from "@/components/status/load-error";
import {
  ALERT_DAYS,
  daysLeftText,
  inWindow,
  mySchools,
  urgentDeadlines,
  WINDOWS,
  type DeadlineRow,
  type DeadlineWindow,
  type SchoolScope,
} from "@/lib/dashboard/next-deadlines";
import { classStartFor } from "@/lib/schools/deadline";
import { useDashboard } from "./dashboard-data";
import { GetStarted } from "./get-started";

/** Rows listed before "Show all". */
const ROWS_SHOWN = 6;

/** The deadlines tab and schools the user last picked, kept in this browser. */
const TAB_KEY = "dentivara:deadline-tab";
const SCOPE_KEY = "dentivara:deadline-schools";

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // storage unavailable (private mode): use the default
  }
}

function remember(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage unavailable: the choice lasts until the page is left.
  }
}

/** The tab picked last time, or "3 months". (The list only shows in the browser, after loading.) */
function readTab(): DeadlineWindow {
  const saved = read(TAB_KEY);
  return saved && saved in WINDOWS ? (saved as DeadlineWindow) : "quarter";
}

/** The schools picked last time, or all of them. */
function readScope(): SchoolScope {
  const saved = read(SCOPE_KEY);
  return saved === "saved" || saved === "tracked" || saved === "applied"
    ? saved
    : "all";
}

/** Everything under the scores: the deadlines, then the Get started guide. */
export function DashboardOverview() {
  const state = useDashboard();
  if (state.status === "error") return <LoadError what="your dashboard" />;
  if (state.status === "loading") return <OverviewSkeleton />;
  const { profile, readiness, applications, deadlines } = state.data;

  return (
    <div className="space-y-5">
      <DeadlineAlert rows={urgentDeadlines(deadlines.rows)} />
      <Deadlines rows={deadlines.rows} />
      <GetStarted
        profile={profile}
        readiness={readiness}
        applications={applications}
      />
    </div>
  );
}

/**
 * A warning, shown only when the user's own saved or tracked schools close within two weeks and
 * aren't marked as applied.
 */
function DeadlineAlert({ rows }: { rows: DeadlineRow[] }) {
  if (rows.length === 0) return null;
  const urgent = rows.some(
    (r) => r.deadline.status === "upcoming" && r.deadline.daysLeft <= 7,
  );
  return (
    <section
      aria-labelledby="deadline-alert-title"
      className={`flex gap-3 rounded-3xl border p-4 sm:gap-4 sm:p-5 ${
        urgent
          ? "border-coral-100 bg-coral-100/40"
          : "border-amber-200 bg-amber-50"
      }`}
    >
      <span
        className={`grid size-10 shrink-0 place-content-center rounded-2xl text-white ${
          urgent ? "bg-coral-700" : "bg-amber-600"
        }`}
      >
        <AlarmClock aria-hidden="true" className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 id="deadline-alert-title" className="text-ink-950 font-semibold">
          {rows.length === 1
            ? "One of your schools closes soon"
            : `${rows.length} of your schools close within ${ALERT_DAYS} days`}
        </h2>
        <ul className="mt-1.5 space-y-1">
          {rows.map(({ school, deadline: d }) =>
            d.status !== "upcoming" ? null : (
              <li key={school.slug} className="text-ink-700 text-sm">
                <Link
                  href={`/schools/${school.slug}`}
                  className="text-ink-950 hover:text-aqua-700 font-semibold underline-offset-4 hover:underline"
                >
                  {school.name}
                </Link>{" "}
                ·{" "}
                <span
                  className={`font-semibold ${
                    d.daysLeft <= 7 ? "text-coral-700" : "text-amber-700"
                  }`}
                >
                  {daysLeftText(d.daysLeft)}
                </span>{" "}
                (
                {d.date.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
                )
              </li>
            ),
          )}
        </ul>
        <p className="text-ink-600 mt-2 text-sm">
          Not marked as applied yet.{" "}
          <Link
            href="/applications"
            className="text-aqua-700 hover:text-ink-950 font-semibold"
          >
            Update Apply & Track
          </Link>
        </p>
      </div>
    </section>
  );
}

/** "in the next 3 months", "that have closed"… */
function phrase(tab: DeadlineWindow): string {
  if (tab === "passed") return "that have closed";
  if (tab === "upcoming") return "coming up";
  return `in the next ${WINDOWS[tab].label.replace(/^1 /, "")}`;
}

/**
 * A deadline's status, as traffic-light colours with a word (so it doesn't rely on colour):
 * red Closed, amber Closing soon (30 days or less), green Open; grey Expected for a yearly date
 * the school hasn't confirmed for this cycle (never green: nobody should rely on a guess), and
 * grey with no word when no date is published.
 */
function urgency(row: DeadlineRow) {
  const d = row.deadline;
  if (d.status === "upcoming" && d.yearly)
    return {
      bar: "bg-ink-600",
      text: "text-ink-600",
      word: "Expected",
      pill: "bg-ink-100 text-ink-700",
    };
  if (d.status === "passed")
    return {
      bar: "bg-coral-700",
      text: "text-coral-700",
      word: "Closed",
      pill: "bg-coral-100 text-coral-700",
    };
  if (d.status === "none")
    return { bar: "bg-ink-600", text: "text-ink-600", word: null, pill: "" };
  if (d.daysLeft <= 30)
    return {
      bar: "bg-amber-700",
      text: "text-amber-700",
      word: "Closing soon",
      pill: "bg-amber-50 text-amber-800",
    };
  return {
    bar: "bg-emerald-700",
    text: "text-emerald-700",
    word: "Open",
    pill: "bg-emerald-50 text-emerald-800",
  };
}

const SECTION_TITLES = {
  upcoming: "Open",
  passed: "Closed",
  none: "No date yet",
} as const;

/**
 * The rows under headings: by section (upcoming, passed, no date; only titled when listing the
 * user's own schools, which mixes them) and, within a section, by month ("January 2027").
 */
function arrange(rows: DeadlineRow[]) {
  const sections: {
    id: keyof typeof SECTION_TITLES;
    months: { month: string; rows: DeadlineRow[] }[];
  }[] = [];
  for (const row of rows) {
    const d = row.deadline;
    if (sections.at(-1)?.id !== d.status)
      sections.push({ id: d.status, months: [] });
    const months = sections.at(-1)!.months;
    const month =
      d.status === "none"
        ? ""
        : d.date.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          });
    if (months.at(-1)?.month !== month) months.push({ month, rows: [] });
    months.at(-1)!.rows.push(row);
  }
  return sections;
}

function Deadlines({ rows }: { rows: DeadlineRow[] }) {
  const [tab, setTab] = useState<DeadlineWindow>(readTab);
  const [scope, setScope] = useState<SchoolScope>(readScope);
  const [showAll, setShowAll] = useState(false);
  const list = scope === "all" ? inWindow(rows, tab) : mySchools(rows, scope);
  const shown = showAll ? list : list.slice(0, ROWS_SHOWN);
  const counts = {
    saved: rows.filter((r) => r.saved).length,
    tracked: rows.filter((r) => r.tracked).length,
    applied: rows.filter((r) => r.applied).length,
  };

  const pickTab = (id: DeadlineWindow) => {
    setTab(id);
    remember(TAB_KEY, id);
    setShowAll(false);
  };
  const pickScope = (id: SchoolScope) => {
    setScope(id);
    remember(SCOPE_KEY, id);
    setShowAll(false);
  };

  const summary =
    scope === "all"
      ? `${list.length === 1 ? "school" : "schools"} ${phrase(tab)}`
      : scope === "saved"
        ? `saved ${list.length === 1 ? "school" : "schools"}`
        : scope === "tracked"
          ? `${list.length === 1 ? "school" : "schools"} in Apply & Track`
          : `${list.length === 1 ? "school" : "schools"} applied to`;

  // Months sit under the section headings (h3), or straight under "Deadlines" (h2) for All schools.
  const MonthHeading = scope === "all" ? "h3" : "h4";

  return (
    <section
      aria-labelledby="deadlines-title"
      // overflow-clip (not hidden) keeps the rounded corners without stopping the sticky bars.
      className="border-ink-100 overflow-clip rounded-3xl border bg-white shadow-[0_16px_40px_-28px_rgb(11_53_80/0.6)]"
    >
      <div className="from-aqua-50/80 bg-gradient-to-b to-white px-4 pt-5 pb-3 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <div className="flex items-center gap-3">
            <span className="bg-aqua-700 grid size-10 shrink-0 place-content-center rounded-2xl text-white shadow-[0_8px_20px_-10px_rgb(3_105_161/0.9)]">
              <CalendarClock aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h2
                id="deadlines-title"
                className="font-heading text-ink-950 text-xl font-bold tracking-tight"
              >
                Deadlines
              </h2>
              <p className="text-ink-600 text-sm" aria-live="polite">
                <span className="text-ink-950 font-semibold">
                  {list.length}
                </span>{" "}
                {summary}
              </p>
            </div>
          </div>

          {/* Which schools: all, or the user's saved, tracked or applied ones, with how many. */}
          <div
            role="group"
            aria-label="Which schools"
            className="grid w-full grid-cols-2 gap-1.5 sm:flex sm:w-auto sm:gap-2"
          >
            {(
              [
                { id: "all", label: "All schools", count: null },
                { id: "saved", label: "Saved", count: counts.saved },
                {
                  id: "tracked",
                  label: "Apply & Track",
                  count: counts.tracked,
                },
                { id: "applied", label: "Applied", count: counts.applied },
              ] as const
            ).map(({ id, label, count }) => {
              const active = id === scope;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => pickScope(id)}
                  className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border px-2 text-xs font-semibold whitespace-nowrap transition-all sm:gap-2 sm:px-3.5 sm:text-sm ${
                    active
                      ? "border-aqua-700 bg-aqua-700 text-white shadow-[0_8px_20px_-10px_rgb(3_105_161/0.9)]"
                      : "border-ink-200 text-ink-700 hover:border-aqua-300 bg-white"
                  }`}
                >
                  {label}
                  {count !== null && (
                    <span
                      className={`grid min-w-6 place-content-center rounded-full px-1.5 text-xs tabular-nums ${
                        active ? "bg-white/25" : "bg-ink-100 text-ink-950"
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {scope === "all" && (
        // Stays at the top while the list scrolls (below the phone top bar, 65px high).
        <div className="sticky top-[65px] z-20 bg-white/95 px-4 py-2 backdrop-blur sm:px-6 lg:top-0">
          <div
            role="tablist"
            aria-label="Show deadlines"
            className="bg-ink-100/60 grid grid-cols-5 gap-1 rounded-full p-1"
          >
            {(Object.keys(WINDOWS) as DeadlineWindow[]).map((id) => {
              const active = id === tab;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls="deadline-list"
                  aria-label={WINDOWS[id].label}
                  onClick={() => pickTab(id)}
                  className={`min-h-10 rounded-full px-1 text-xs font-semibold whitespace-nowrap transition-all sm:text-sm ${
                    active
                      ? "text-aqua-700 bg-white shadow-[0_4px_12px_-6px_rgb(11_53_80/0.5)]"
                      : "text-ink-600 hover:text-ink-950"
                  }`}
                >
                  <span className="sm:hidden">{WINDOWS[id].short}</span>
                  <span className="max-sm:hidden">{WINDOWS[id].label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div
        id="deadline-list"
        role={scope === "all" ? "tabpanel" : undefined}
        aria-labelledby="deadlines-title"
        className="px-4 pb-4 sm:px-6 sm:pb-5"
      >
        {list.length === 0 ? (
          <Empty
            scope={scope}
            tab={tab}
            onAllUpcoming={() => pickTab("upcoming")}
          />
        ) : (
          arrange(shown).map((section) => (
            <div key={section.id} className="mt-3">
              {scope !== "all" && (
                <h3 className="text-ink-950 mt-2 text-sm font-semibold">
                  {SECTION_TITLES[section.id]}
                </h3>
              )}
              {section.months.map(({ month, rows: inMonth }) => (
                <div key={month || "none"} className="mt-2">
                  {month && (
                    // The month stays in view too, just below the tabs. It is a level-3
                    // heading when there are no section headings above it (All schools).
                    <MonthHeading
                      className={`text-ink-600 sticky z-10 bg-white py-1.5 text-xs font-bold tracking-[0.14em] uppercase ${
                        scope === "all"
                          ? "top-[129px] lg:top-16"
                          : "top-[65px] lg:top-0"
                      }`}
                    >
                      {month}
                    </MonthHeading>
                  )}
                  <ul className="mt-1.5 space-y-2">
                    {inMonth.map((row) => (
                      <DeadlineItem
                        key={row.school.slug}
                        row={row}
                        tag={tagFor(row, scope)}
                      />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ))
        )}

        {list.length > ROWS_SHOWN && (
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="border-ink-100 text-aqua-700 hover:bg-enamel mt-4 flex min-h-11 w-full items-center justify-center gap-1 rounded-2xl border text-sm font-semibold transition-colors"
          >
            {showAll ? "Show fewer" : `Show all ${list.length}`}
            <ChevronDown
              aria-hidden="true"
              className={`size-4 transition-transform ${showAll ? "rotate-180" : ""}`}
            />
          </button>
        )}
      </div>
    </section>
  );
}

/** What an empty list says, with a way forward. */
function Empty({
  scope,
  tab,
  onAllUpcoming,
}: {
  scope: SchoolScope;
  tab: DeadlineWindow;
  onAllUpcoming: () => void;
}) {
  const link =
    "text-aqua-700 hover:text-ink-950 mt-1 inline-flex min-h-11 items-center text-sm font-semibold";
  return (
    <div className="py-10 text-center">
      <CalendarCheck2
        aria-hidden="true"
        className="text-aqua-600 mx-auto size-10"
      />
      <p className="text-ink-950 mt-3 font-semibold">
        {scope === "saved"
          ? "You haven't saved any schools yet"
          : scope === "tracked"
            ? "No schools in Apply & Track yet"
            : scope === "applied"
              ? "No schools marked as applied yet"
              : `No deadlines ${phrase(tab)}`}
      </p>
      {scope === "saved" ? (
        <Link href="/schools" className={link}>
          Find schools to save
        </Link>
      ) : scope === "tracked" || scope === "applied" ? (
        <Link href="/applications" className={link}>
          Open Apply & Track
        </Link>
      ) : (
        tab !== "upcoming" &&
        tab !== "passed" && (
          <button type="button" onClick={onAllUpcoming} className={link}>
            See all open deadlines
          </button>
        )
      )}
    </div>
  );
}

/**
 * Under a deadline: which class it is for, and how sure the date is: published by the school
 * for this cycle, only expected from its yearly date, or over with no new date yet.
 */
function DeadlineNotes({ row }: { row: DeadlineRow }) {
  const d = row.deadline;
  if (d.status === "none") return null;
  const forClass = classStartFor(row.school.classStart, d);
  const which = forClass
    ? `Class starts ${forClass}`
    : "Class start not stated by the school";
  const sureness =
    d.status === "passed"
      ? "Next deadline not announced yet"
      : d.yearly
        ? "Expected date, not confirmed yet"
        : "Confirmed by the school";
  return (
    <p className="text-ink-600 mt-0.5 text-xs">
      {which && (
        <span className="text-ink-800 font-semibold">
          {which}
          {" · "}
        </span>
      )}
      {sureness}
    </p>
  );
}

/**
 * The cycle a deadline belongs to, named by the year its class starts ("2027 cycle"), so a
 * deadline in 2026 for a class starting in 2027 reads as the 2027 cycle at a glance.
 */
function CycleBadge({ row }: { row: DeadlineRow }) {
  const year = classStartFor(row.school.classStart, row.deadline)?.match(
    /\d{4}/,
  )?.[0];
  if (!year) return null;
  return (
    <span className="border-ink-200 text-ink-900 rounded-full border px-2 py-0.5 text-xs font-bold">
      {year} cycle
    </span>
  );
}

/** A row's tag shown beside the school: what's not already said by the list it's in. */
type ShownTag = NonNullable<DeadlineRow["tag"]> | "Not applied yet" | null;

function tagFor(row: DeadlineRow, scope: SchoolScope): ShownTag {
  if (scope === "tracked") return row.applied ? "Applied" : "Not applied yet";
  if (scope === "applied") return null;
  if (scope === "saved" && row.tag === "Saved") return null;
  return row.tag;
}

function DeadlineItem({ row, tag }: { row: DeadlineRow; tag: ShownTag }) {
  const { school, deadline: d, daysAgo } = row;
  const tone = urgency(row);
  const days =
    d.status === "passed" ? daysAgo : d.status === "upcoming" ? d.daysLeft : 0;

  return (
    <li
      data-testid="deadline-row"
      className="border-ink-100 hover:border-aqua-300 relative flex items-center gap-3 rounded-2xl border bg-white p-2.5 pr-4 transition-all hover:shadow-[0_10px_24px_-18px_rgb(11_53_80/0.6)] sm:gap-4"
    >
      {/* A small calendar page. */}
      {d.status === "none" ? (
        <span className="border-ink-100 text-ink-300 grid h-[50px] w-12 shrink-0 place-content-center rounded-xl border border-dashed text-lg font-bold">
          –
        </span>
      ) : (
        <time
          dateTime={`${d.date.getFullYear()}-${String(d.date.getMonth() + 1).padStart(2, "0")}-${String(d.date.getDate()).padStart(2, "0")}`}
          className="border-ink-100 w-12 shrink-0 overflow-hidden rounded-xl border text-center"
        >
          <span
            className={`block py-0.5 text-[10px] font-bold tracking-wide text-white uppercase ${tone.bar}`}
          >
            {d.date.toLocaleDateString("en-US", { month: "short" })}
          </span>
          <span className="font-heading text-ink-950 block py-1 text-lg leading-none font-extrabold tabular-nums">
            {d.date.getDate()}
          </span>
        </time>
      )}

      <div className="min-w-0 flex-1">
        <Link
          href={`/schools/${school.slug}`}
          className="text-ink-950 hover:text-aqua-700 block leading-snug font-semibold after:absolute after:inset-0 after:rounded-2xl"
        >
          {school.name}
        </Link>
        <p className="text-ink-600 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          <span>
            {school.city}, {school.state}
          </span>
          {tone.word && (
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${tone.pill}`}
            >
              {tone.word}
            </span>
          )}
          <CycleBadge row={row} />
          {tag && <Tag tag={tag} />}
        </p>
        <DeadlineNotes row={row} />
      </div>

      <span className={`shrink-0 text-right ${tone.text}`}>
        {d.status === "none" ? (
          <span className="text-xs font-semibold">Not published</span>
        ) : days === 0 && d.status === "upcoming" ? (
          <span className="font-heading block text-lg font-extrabold">
            Today
          </span>
        ) : (
          <>
            <span className="font-heading block text-2xl leading-none font-extrabold tabular-nums">
              {days}
            </span>
            <span className="text-[11px] font-semibold">
              {d.status === "passed"
                ? days === 1
                  ? "day ago"
                  : "days ago"
                : days === 1
                  ? "day left"
                  : "days left"}
            </span>
          </>
        )}
      </span>
    </li>
  );
}

function Tag({ tag }: { tag: NonNullable<ShownTag> }) {
  const style =
    tag === "Applied"
      ? "bg-emerald-50 text-emerald-700"
      : tag === "Saved"
        ? "bg-aqua-50 text-aqua-700"
        : tag === "Not applied yet"
          ? "bg-amber-50 text-amber-800"
          : "bg-violet-50 text-violet-700";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-px text-xs font-semibold ${style}`}
    >
      {tag === "Applied" && (
        <Check aria-hidden="true" className="size-3" strokeWidth={3} />
      )}
      {tag === "In Apply & Track" ? "Tracking" : tag}
    </span>
  );
}

function OverviewSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading your dashboard"
      className="border-ink-100 h-96 animate-pulse rounded-3xl border bg-white"
    />
  );
}
