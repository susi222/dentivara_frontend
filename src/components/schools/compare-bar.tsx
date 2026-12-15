"use client";

import { GitCompareArrows, X } from "lucide-react";
import Link from "next/link";
import { shortSchoolName } from "@/lib/schools/short-name";
import { MAX_COMPARE, type CompareItem } from "./compare-selection";

const compareButton =
  "inline-flex min-h-9 shrink-0 items-center justify-center gap-2 rounded-lg px-3.5 text-sm whitespace-nowrap font-semibold transition-colors";

/** Floats at the bottom of the school list while schools are selected for comparison. */
export function CompareBar({
  items,
  onRemove,
  onClear,
}: {
  items: CompareItem[];
  onRemove: (slug: string) => void;
  onClear: () => void;
}) {
  if (items.length === 0) return null;
  const ready = items.length === MAX_COMPARE;

  return (
    <div
      data-above-tabbar
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-3 pb-2 sm:pb-4"
    >
      <div
        role="region"
        aria-label="Schools to compare"
        className="border-aqua-200 bg-aqua-50 text-ink-950 pointer-events-auto mx-auto flex w-full max-w-3xl flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border p-2 shadow-[0_20px_50px_-12px_rgb(11_31_51/0.35)] sm:flex-nowrap sm:pl-4"
      >
        <p
          aria-live="polite"
          className="min-w-0 flex-1 pl-1 text-[0.8125rem] leading-tight font-semibold sm:max-w-32 sm:flex-none sm:pl-0"
        >
          {ready
            ? "Ready to compare"
            : `Select ${MAX_COMPARE - items.length} more school`}
        </p>
        <ul className="order-first flex w-full min-w-0 gap-2 sm:order-none sm:w-auto sm:flex-1">
          {items.map((item) => (
            <li
              key={item.slug}
              className="border-aqua-100 flex min-w-0 flex-1 items-center gap-1 rounded-lg border bg-white py-1 pr-1 pl-2.5 text-[0.8125rem] font-medium"
            >
              <span title={item.name} className="min-w-0 flex-1 truncate">
                {shortSchoolName(item.name)}
              </span>
              <button
                type="button"
                onClick={() => onRemove(item.slug)}
                aria-label={`Remove ${item.name}`}
                className="text-ink-600 hover:bg-ink-100 hover:text-ink-950 inline-flex size-6 shrink-0 items-center justify-center rounded-md"
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onClear}
            className="text-ink-600 hover:text-ink-950 min-h-9 px-2 text-sm font-semibold"
          >
            Clear
          </button>
          {ready ? (
            <Link
              href={`/compare?a=${items[0].slug}&b=${items[1].slug}`}
              className={`${compareButton} bg-aqua-700 hover:bg-ink-900 text-white`}
            >
              <GitCompareArrows
                aria-hidden="true"
                className="hidden size-4 sm:block"
              />
              Compare schools
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className={`${compareButton} bg-ink-100 text-ink-600 cursor-not-allowed`}
            >
              <GitCompareArrows
                aria-hidden="true"
                className="hidden size-4 sm:block"
              />
              Compare schools
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
