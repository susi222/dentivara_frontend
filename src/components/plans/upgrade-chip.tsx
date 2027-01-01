"use client";

import { ArrowUpRight } from "lucide-react";
import { usePathname } from "next/navigation";

/**
 * The plan badge's Upgrade button (Free plan). Left out on My plan itself, where the plans
 * are already on the page (QA UI/UX report, Dec 2026).
 */
export function UpgradeChip({ large }: { large: boolean }) {
  if (usePathname() === "/plan") return null;
  return (
    <span
      className={`bg-aqua-700 group-hover:bg-aqua-800 ml-1.5 inline-flex items-center gap-1 rounded-lg font-semibold text-white transition-colors ${
        large ? "px-3.5 py-2 text-sm" : "px-2.5 py-1.5 text-xs"
      }`}
    >
      Upgrade
      <ArrowUpRight aria-hidden="true" className="size-3.5" />
    </span>
  );
}
