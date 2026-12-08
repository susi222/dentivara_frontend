import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Page numbers to show: every page when there are few, otherwise the first, the last and the
 * neighbours of the current page, with "gap" where pages are skipped.
 */
export function pageItems(current: number, total: number): (number | "gap")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);
  const items: (number | "gap")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) items.push("gap");
    items.push(p);
  });
  return items;
}

const baseButton =
  "inline-flex min-h-10 min-w-10 items-center justify-center rounded-xl border text-sm font-semibold transition-colors";

export function Pagination({
  page,
  totalPages,
  onChange,
  label = "School list pages",
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  /** Names the pager for screen readers. */
  label?: string;
}) {
  if (totalPages <= 1) return null;
  return (
    <nav
      aria-label={label}
      className="flex flex-wrap items-center justify-center gap-1.5 pt-2"
    >
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        className={`${baseButton} border-ink-200 text-ink-900 hover:border-aqua-600 gap-1 bg-white px-3 disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <ChevronLeft aria-hidden="true" className="size-4" />
        {/* Arrows only on small phones, so the pager fits on one line. */}
        <span className="max-[400px]:sr-only">Previous</span>
      </button>
      {pageItems(page, totalPages).map((item, i) =>
        item === "gap" ? (
          <span
            key={`gap-${i}`}
            aria-hidden="true"
            className="text-ink-600 px-1"
          >
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            aria-current={item === page ? "page" : undefined}
            aria-label={`Page ${item}`}
            className={`${baseButton} ${
              item === page
                ? "border-aqua-700 bg-aqua-700 text-white"
                : "border-ink-200 text-ink-900 hover:border-aqua-600 bg-white"
            }`}
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        className={`${baseButton} border-ink-200 text-ink-900 hover:border-aqua-600 gap-1 bg-white px-3 disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <span className="max-[400px]:sr-only">Next</span>
        <ChevronRight aria-hidden="true" className="size-4" />
      </button>
    </nav>
  );
}
