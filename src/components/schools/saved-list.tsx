"use client";

import { Search, Star } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Notice } from "@/components/auth/notice";
import { CompareBar } from "./compare-bar";
import { useCompareSelection } from "./compare-selection";
import { SchoolCard } from "./school-card";
import { SchoolGridSkeleton } from "./school-browser";
import { useSavedSchools } from "./saved-schools";

/** The user's saved schools as cards, most recently saved first. */
export function SavedList() {
  const { status, schools, retry } = useSavedSchools();
  const comparison = useCompareSelection();
  const [query, setQuery] = useState("");

  if (status === "idle" || status === "loading") return <SchoolGridSkeleton />;
  if (status === "error") {
    return (
      <div className="space-y-3">
        <Notice tone="error">
          We couldn&apos;t load your saved schools. Please try again.
        </Notice>
        <button
          type="button"
          onClick={retry}
          className="text-aqua-700 hover:text-ink-900 text-sm font-semibold"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <section
      aria-labelledby="saved-heading"
      className={`space-y-5 ${comparison.items.length ? "pb-48 sm:pb-24" : ""}`}
    >
      <h2
        id="saved-heading"
        aria-live="polite"
        // The count is shown in the tiles above the list.
        className="sr-only"
      >
        {schools.length} saved {schools.length === 1 ? "school" : "schools"}
      </h2>

      {schools.length === 0 ? (
        <div className="border-ink-200 rounded-2xl border border-dashed bg-white p-8 text-center">
          <Star aria-hidden="true" className="mx-auto size-8 text-amber-500" />
          <p className="text-ink-900 mt-3 font-semibold">
            No saved schools yet
          </p>
          <p className="text-ink-700 mt-1 text-sm">
            Tap the star on any school to keep it here.
          </p>
          <Link
            href="/dashboard"
            className="bg-aqua-700 hover:bg-ink-900 mt-4 inline-flex min-h-10 items-center rounded-full px-5 text-sm font-semibold text-white"
          >
            Browse schools
          </Link>
        </div>
      ) : (
        <>
          <div className="relative">
            <label htmlFor="saved-search" className="sr-only">
              Search saved schools
            </label>
            <Search
              aria-hidden="true"
              className="text-ink-600 pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2"
            />
            <input
              id="saved-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, abbreviation or city…"
              className="border-ink-100 text-ink-900 placeholder:text-ink-600 focus:border-aqua-500 focus:ring-aqua-100 min-h-12 w-full rounded-2xl border bg-white pr-4 pl-12 text-[15px] shadow-[0_10px_28px_-18px_rgb(11_61_53/0.45)] focus:ring-4 focus:outline-none"
            />
          </div>
          {matching(schools, query).length === 0 && (
            <p className="border-ink-200 text-ink-700 rounded-2xl border border-dashed bg-white p-6 text-center">
              No saved schools match &ldquo;{query}&rdquo;.
            </p>
          )}
          <ul className="space-y-3">
            {matching(schools, query).map((school) => (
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
        </>
      )}

      <CompareBar
        items={comparison.items}
        onRemove={comparison.remove}
        onClear={comparison.clear}
      />
    </section>
  );
}

/**
 * Saved schools whose name, university, city, state or abbreviation (UCLA, UCSF, NYU…)
 * contains the search. Matches the server-side search on the Schools page.
 */
export function matching<
  T extends {
    name: string;
    university: string;
    city: string;
    state: string;
    abbreviations: string;
  },
>(schools: T[], query: string): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return schools;
  return schools.filter((school) =>
    [
      school.name,
      school.university,
      school.city,
      school.state,
      school.abbreviations,
    ].some((field) => field.toLowerCase().includes(q)),
  );
}
