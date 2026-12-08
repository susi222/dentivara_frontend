"use client";

import { GitCompareArrows, X } from "lucide-react";
import Link from "next/link";
import { MAX_COMPARE, type CompareItem } from "./compare-selection";

const compareButton =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors";

/** Floats at the bottom of the dashboard while schools are selected for comparison. */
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
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-3 pb-3 sm:pb-5"
    >
      <div
        role="region"
        aria-label="Schools to compare"
        className="bg-deep pointer-events-auto mx-auto flex w-full max-w-3xl flex-wrap items-center gap-x-4 gap-y-2.5 rounded-2xl px-4 py-3 text-white shadow-[0_20px_50px_-12px_rgb(11_36_32/0.55)] sm:px-5"
      >
        <p
          aria-live="polite"
          className="w-full text-sm leading-tight font-semibold sm:w-auto sm:max-w-36"
        >
          {ready
            ? "Ready to compare"
            : `Select ${MAX_COMPARE - items.length} more school to compare`}
        </p>
        <ul className="flex w-full flex-wrap gap-2 sm:w-auto sm:min-w-0 sm:flex-1">
          {items.map((item) => (
            <li
              key={item.slug}
              className="inline-flex max-w-full items-center gap-2 rounded-lg bg-white/10 py-1 pr-1 pl-2 text-sm font-medium"
            >
              <span className="truncate">{item.name}</span>
              <button
                type="button"
                onClick={() => onRemove(item.slug)}
                aria-label={`Remove ${item.name}`}
                className="inline-flex size-6 shrink-0 items-center justify-center rounded-md hover:bg-white/15"
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
        <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
          <button
            type="button"
            onClick={onClear}
            className="text-ink-300 px-2 text-sm font-semibold hover:text-white"
          >
            Clear
          </button>
          {ready ? (
            <Link
              href={`/compare?a=${items[0].slug}&b=${items[1].slug}`}
              className={`${compareButton} bg-aqua-400 text-ink-950 hover:bg-white`}
            >
              <GitCompareArrows aria-hidden="true" className="size-4" />
              Compare schools
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className={`${compareButton} bg-aqua-400/40 text-ink-950/70 cursor-not-allowed`}
            >
              <GitCompareArrows aria-hidden="true" className="size-4" />
              Compare schools
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
