import { ArrowUpRight, Gem, Layers } from "lucide-react";
import Link from "next/link";
import { PLAN_NAMES, type PlanId } from "@/content/plans";

/** The plan's icon tile and name colours. */
const TONES: Record<PlanId, { tile: string; name: string }> = {
  free: { tile: "bg-ink-100 text-ink-600", name: "text-ink-900" },
  monthly: { tile: "bg-sky-100 text-sky-700", name: "text-sky-800" },
  yearly: { tile: "bg-sky-100 text-sky-700", name: "text-sky-800" },
  pro: { tile: "bg-aqua-100 text-aqua-700", name: "text-aqua-800" },
  premium: { tile: "bg-amber-100 text-amber-700", name: "text-amber-800" },
};

/**
 * The applicant's plan, in the top-right corner of every signed-in page, linking to My plan:
 * a small "Current plan" label over the plan's name, and an Upgrade button on Free. Staff have
 * no plan and get nothing.
 * `compact`: the phone top bar, where only the plan's name fits. `large`: the desktop corner.
 */
export function PlanBadge({
  plan,
  compact = false,
  large = false,
}: {
  plan: PlanId;
  compact?: boolean;
  large?: boolean;
}) {
  const free = plan === "free";
  const name = PLAN_NAMES[plan];
  const tone = TONES[plan];
  const Icon = free ? Layers : Gem;
  // With the Upgrade button the badge ends tight against it; otherwise after the name.
  const endPad = free && !compact ? "pr-1.5" : large ? "pr-4" : "pr-3";
  return (
    <Link
      href="/plan"
      aria-label={
        free
          ? "Current plan: Free. See plans and upgrade"
          : `Current plan: ${name}. See My plan`
      }
      className={`group border-ink-200 hover:border-aqua-300 inline-flex shrink-0 items-center rounded-xl border bg-white whitespace-nowrap shadow-[0_1px_2px_rgb(11_53_80/0.06)] transition-colors ${
        large ? "min-h-12 gap-2.5 py-1.5 pl-1.5" : "min-h-9 gap-2 py-1 pl-1"
      } ${endPad}`}
    >
      <span
        aria-hidden="true"
        className={`flex shrink-0 items-center justify-center rounded-lg ${tone.tile} ${
          large ? "size-9" : "size-7"
        }`}
      >
        <Icon className={large ? "size-[18px]" : "size-4"} />
      </span>
      <span className="flex flex-col text-left leading-tight">
        {!compact && (
          <span className="text-ink-500 text-[10px] font-semibold tracking-[0.08em] uppercase">
            Current plan
          </span>
        )}
        <span
          className={`font-semibold ${tone.name} ${large ? "text-sm" : "text-[13px]"}`}
        >
          {name}
        </span>
      </span>
      {free && !compact && (
        <span
          className={`bg-aqua-700 group-hover:bg-aqua-800 ml-1.5 inline-flex items-center gap-1 rounded-lg font-semibold text-white transition-colors ${
            large ? "px-3.5 py-2 text-sm" : "px-2.5 py-1.5 text-xs"
          }`}
        >
          Upgrade
          <ArrowUpRight aria-hidden="true" className="size-3.5" />
        </span>
      )}
    </Link>
  );
}
