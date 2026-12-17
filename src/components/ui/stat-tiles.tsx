import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export type StatTile = {
  icon: LucideIcon;
  /** The big number or word, e.g. "45". Without one, the label is shown in bold. */
  value?: ReactNode;
  label: ReactNode;
  /** A smaller line under the label. */
  note?: ReactNode;
  /** Colour of the icon disc. */
  tone?: "aqua" | "green" | "blue" | "amber";
  href?: string;
};

const TONES = {
  aqua: "from-[#e3f3fd] to-[#c4e6fa] text-aqua-700",
  green: "from-[#e4f0f8] to-[#c6ddec] text-emerald-600",
  blue: "from-[#e4f0fb] to-[#c9def4] text-sky-700",
  amber: "from-[#fdf3dc] to-[#f8e1a8] text-amber-600",
};

/** Featured tiles: a solid colour per tone, with white text. */
const FEATURED = {
  aqua: "from-aqua-700 to-[#0b3550]",
  green: "from-emerald-600 to-emerald-800",
  blue: "from-sky-600 to-indigo-800",
  amber: "from-amber-500 to-amber-700",
};

/** A row of frosted tiles with an icon and a number, under a page title. */
export function StatTiles({
  items,
  label,
  headingFont = false,
  columns,
  featured = false,
}: {
  items: StatTile[];
  /** Bigger, coloured tiles that stand out, e.g. the dashboard's scores. */
  featured?: boolean;
  /** Tiles per row on wider screens; by default 4 when there are 4 or more, else 3. */
  columns?: 3 | 4;
  /** Names the group for screen readers, e.g. "At a glance". */
  label: string;
  /** Numbers in the dashboard's bold heading font. */
  headingFont?: boolean;
}) {
  return (
    <ul
      aria-label={label}
      className={`grid grid-cols-2 gap-2.5 sm:gap-3 ${
        (columns ?? (items.length >= 4 ? 4 : 3)) === 4
          ? "md:grid-cols-4"
          : "md:grid-cols-3"
      }`}
    >
      {items.map((item, i) => {
        const Icon = item.icon;
        const body = (
          <>
            <span
              className={`grid size-11 shrink-0 place-items-center rounded-full sm:size-12 ${
                featured
                  ? "bg-white/15 text-white ring-1 ring-white/25"
                  : `bg-gradient-to-br ${TONES[item.tone ?? "aqua"]}`
              }`}
            >
              <Icon aria-hidden="true" className="size-5 sm:size-6" />
            </span>
            <span className="min-w-0">
              {item.value !== undefined && (
                <span
                  className={`block leading-tight font-bold tabular-nums ${
                    featured
                      ? "text-3xl text-white sm:text-4xl"
                      : "text-ink-950 text-xl sm:text-2xl"
                  } ${headingFont ? "font-heading font-extrabold" : ""}`}
                >
                  {item.value}
                </span>
              )}
              <span
                className={
                  featured
                    ? "block text-[13px] leading-snug font-semibold text-white sm:text-[15px]"
                    : item.value !== undefined
                      ? "text-ink-700 block text-[13px] leading-snug sm:text-sm"
                      : "text-ink-950 block text-sm leading-snug font-semibold sm:text-[15px]"
                }
              >
                {item.label}
              </span>
              {item.note && (
                <span
                  className={`block text-xs leading-snug ${featured ? "text-white/80" : "text-ink-600"}`}
                >
                  {item.note}
                </span>
              )}
            </span>
          </>
        );
        const tileClass = featured
          ? `flex h-full items-center gap-3 rounded-2xl bg-gradient-to-br p-4 shadow-[0_18px_36px_-18px_rgb(11_53_80/0.7)] sm:gap-4 sm:p-5 ${FEATURED[item.tone ?? "aqua"]}`
          : "flex h-full items-center gap-3 rounded-2xl border border-white/80 bg-white/70 p-3 shadow-[0_12px_30px_-18px_rgb(11_53_80/0.45)] backdrop-blur sm:p-4";
        return (
          <li
            key={i}
            // An odd last tile fills the row on phones rather than sitting alone.
            className={
              items.length % 2 === 1 && i === items.length - 1
                ? "max-md:col-span-2"
                : undefined
            }
          >
            {item.href ? (
              <Link
                href={item.href}
                className={`${tileClass} transition ${featured ? "hover:-translate-y-0.5 hover:brightness-110" : "hover:border-aqua-300"}`}
              >
                {body}
              </Link>
            ) : (
              <div className={tileClass}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
