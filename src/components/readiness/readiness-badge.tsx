"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { load } from "@/lib/load";
import type { Readiness } from "@/lib/profile/types";
import { ReadinessRing } from "./readiness-ring";

/**
 * Fired on window by the My Requirements editor after each save, with the new percentage as
 * `detail`, so the sidebar ring updates without reloading the page.
 */
export const READINESS_EVENT = "dentivara:readiness";

export function announceReadiness(percent: number) {
  window.dispatchEvent(new CustomEvent(READINESS_EVENT, { detail: percent }));
}

/** A short status for a preparation readiness percentage. */
export function readinessStatus(percent: number): string {
  if (percent <= 0) return "Not started";
  if (percent < 30) return "Getting started";
  if (percent < 60) return "In progress";
  if (percent < 100) return "Almost ready";
  return "Ready to apply";
}

/** The signed-in user's preparation readiness, or null while loading or if it can't be read. */
function useReadiness(): number | null {
  const [percent, setPercent] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    // Not api(): a failure only hides the ring (the page itself handles sign-in).
    load("/api/profile", { cache: "no-store", signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { readiness?: Readiness } | null) => {
        if (data?.readiness) setPercent(data.readiness.percent);
      })
      .catch(() => {});

    const onUpdate = (event: Event) => {
      const detail = (event as CustomEvent<unknown>).detail;
      if (typeof detail === "number") setPercent(detail);
    };
    window.addEventListener(READINESS_EVENT, onUpdate);
    return () => {
      controller.abort();
      window.removeEventListener(READINESS_EVENT, onUpdate);
    };
  }, []);

  return percent;
}

/**
 * My Requirements is the readiness page itself: it shows its own ring, so the sidebar and top
 * bar rings are left out there (two rings with the same number, QA UI/UX report Dec 2026).
 */
function useOnRequirementsPage(): boolean {
  return usePathname()?.startsWith("/preparation") ?? false;
}

/** Wide screens: a card under the logo in the sidebar, linking to My Requirements. */
export function SidebarReadiness() {
  const percent = useReadiness();
  const onRequirements = useOnRequirementsPage();

  if (onRequirements) return null;
  if (percent === null) {
    // Same height as the card, so the links below don't jump when it appears.
    return (
      <div
        aria-hidden="true"
        className="mx-4 mb-6 h-[88px] rounded-2xl bg-white/60"
      />
    );
  }

  return (
    // No aria-label: what it says (the ring's "0%", "Your readiness", the status) is its name,
    // so voice users can say the words they see.
    <Link
      href="/preparation"
      className="group border-aqua-100 mx-4 mb-6 flex items-center gap-3 rounded-2xl border bg-white/80 p-3 transition-colors hover:bg-white"
    >
      <ReadinessRing percent={percent} size={64} label="" />
      <span className="min-w-0 flex-1">
        <span className="text-ink-600 block text-xs font-semibold tracking-[0.12em] uppercase">
          Your readiness
        </span>
        <span className="text-ink-950 mt-0.5 block text-[15px] leading-snug font-semibold">
          {readinessStatus(percent)}
        </span>
        <span className="text-ink-600 group-hover:text-ink-950 mt-0.5 flex items-center text-xs">
          {percent < 100 ? "Keep preparing" : "View requirements"}
          <ChevronRight aria-hidden="true" className="size-3.5" />
        </span>
      </span>
    </Link>
  );
}

/** Phones and tablets: a small ring in the top bar, linking to My Requirements. */
export function HeaderReadiness() {
  const percent = useReadiness();
  const onRequirements = useOnRequirementsPage();
  if (percent === null || onRequirements) return null;
  return (
    <Link
      href="/preparation"
      aria-label={`Your readiness: ${percent}%, ${readinessStatus(percent)}. Open My Requirements.`}
      title={`Readiness: ${readinessStatus(percent)}`}
      className="rounded-full max-[359px]:hidden"
    >
      <ReadinessRing percent={percent} size={40} label="" />
    </Link>
  );
}
