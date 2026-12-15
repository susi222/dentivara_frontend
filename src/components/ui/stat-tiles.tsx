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
  aqua: "from-[#e3f7f0] to-[#c4ecdf] text-aqua-700",
  green: "from-[#e4f8e8] to-[#c6ecd0] text-emerald-600",
  blue: "from-[#e4f0fb] to-[#c9def4] text-sky-700",
  amber: "from-[#fdf3dc] to-[#f8e1a8] text-amber-600",
};

/** A row of frosted tiles with an icon and a number, under a page title. */
export function StatTiles({
  items,
  label,
  headingFont = false,
}: {
  items: StatTile[];
  /** Names the group for screen readers, e.g. "At a glance". */
  label: string;
  /** Numbers in the dashboard's bold heading font. */
  headingFont?: boolean;
}) {
  return (
    <ul
      aria-label={label}
      className={`grid grid-cols-2 gap-2.5 sm:gap-3 ${
        items.length >= 4 ? "md:grid-cols-4" : "md:grid-cols-3"
      }`}
    >
      {items.map((item, i) => {
        const Icon = item.icon;
        const body = (
          <>
            <span
              className={`grid size-11 shrink-0 place-items-center rounded-full bg-gradient-to-br sm:size-12 ${TONES[item.tone ?? "aqua"]}`}
            >
              <Icon aria-hidden="true" className="size-5 sm:size-6" />
            </span>
            <span className="min-w-0">
              {item.value !== undefined && (
                <span
                  className={`text-ink-950 block text-xl leading-tight font-bold tabular-nums sm:text-2xl ${headingFont ? "font-heading font-extrabold" : ""}`}
                >
                  {item.value}
                </span>
              )}
              <span
                className={
                  item.value !== undefined
                    ? "text-ink-700 block text-[13px] leading-snug sm:text-sm"
                    : "text-ink-950 block text-sm leading-snug font-semibold sm:text-[15px]"
                }
              >
                {item.label}
              </span>
              {item.note && (
                <span className="text-ink-600 block text-xs leading-snug">
                  {item.note}
                </span>
              )}
            </span>
          </>
        );
        const tileClass =
          "flex h-full items-center gap-3 rounded-2xl border border-white/80 bg-white/70 p-3 shadow-[0_12px_30px_-18px_rgb(11_61_53/0.45)] backdrop-blur sm:p-4";
        return (
          <li key={i}>
            {item.href ? (
              <Link
                href={item.href}
                className={`${tileClass} hover:border-aqua-300 transition-colors`}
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
