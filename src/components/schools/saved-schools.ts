"use client";

import { useEffect, useSyncExternalStore } from "react";
import { showUpgrade, upgradeNeeded } from "@/components/plans/upgrade-prompt";
import { freeLimitsApply } from "@/components/plans/use-plan";
import { FREE_LIMITS } from "@/content/plans";
import { redirectToLogin } from "@/lib/auth/client";
import { load as loadData } from "@/lib/load";
import type { SchoolSummary } from "@/lib/schools/types";

/**
 * The signed-in user's saved schools, loaded once from GET /api/saved and shared by every
 * component (save buttons, the Saved page). Saving and removing update the screen at once and
 * are undone if the server rejects them. The data lives in memory only: logging out reloads
 * the page, which clears it.
 */
type State =
  | { status: "idle" | "loading" | "error"; schools: SchoolSummary[] }
  | { status: "ready"; schools: SchoolSummary[] };

const listeners = new Set<() => void>();
let state: State = { status: "idle", schools: [] };
const SERVER_STATE: State = { status: "idle", schools: [] };

function set(next: State) {
  state = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

async function load() {
  if (state.status === "loading" || state.status === "ready") return;
  set({ status: "loading", schools: [] });
  try {
    const res = await loadData("/api/saved", { cache: "no-store" });
    if (res.status === 401) {
      redirectToLogin(); // session expired
      return;
    }
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    const data: { schools: SchoolSummary[] } = await res.json();
    set({ status: "ready", schools: data.schools });
  } catch (error) {
    console.error(error);
    set({ status: "error", schools: [] });
  }
}

/** The last save/remove request sent; the next one waits for it. */
let pending: Promise<unknown> = Promise.resolve();

/**
 * Schools being saved or removed right now: their buttons say "Saving…" and can't be pressed
 * again until the server answers (QA bug 22: no double clicks).
 */
let busy: readonly string[] = [];
const NOT_BUSY: readonly string[] = [];
function setBusy(slug: string, on: boolean) {
  busy = on ? [...busy, slug] : busy.filter((s) => s !== slug);
  listeners.forEach((listener) => listener());
}

/** Saves or removes a school; returns false (and restores the list) if the server refused. */
async function toggle(school: SchoolSummary): Promise<boolean> {
  if (state.status !== "ready" || busy.includes(school.slug)) return false;
  const before = state.schools;
  const saved = before.some((s) => s.slug === school.slug);
  // Free and already at the limit: say so at once, instead of showing "Saved" and taking it
  // back when the server refuses (QA bug list, Dec 2026). The server still checks.
  if (!saved && freeLimitsApply() && before.length >= FREE_LIMITS.saved) {
    showUpgrade(
      `The Free plan can save up to ${FREE_LIMITS.saved} schools. Upgrade to add more.`,
    );
    return false;
  }
  set({
    status: "ready",
    schools: saved
      ? before.filter((s) => s.slug !== school.slug)
      : [school, ...before],
  });
  setBusy(school.slug, true);
  try {
    // The list updates at once, but requests go to the server one at a time, in click order:
    // two quick saves could otherwise be stored in the wrong order ("most recent first").
    const request = pending.then(() =>
      fetch(`/api/saved/${school.slug}`, {
        method: saved ? "DELETE" : "PUT",
        // Finishes even if the user refreshes or leaves right after clicking.
        keepalive: true,
      }),
    );
    pending = request.catch(() => undefined);
    const res = await request;
    if (res.status === 401) {
      redirectToLogin();
      return false;
    }
    // Free plan: only 2 saved schools, and only open ones. The dialog explains; undo below.
    if (await upgradeNeeded(res)) throw new Error("Upgrade required");
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    return true;
  } catch (error) {
    console.error(error);
    if (state.status === "ready") {
      // Undo just this change, keeping any others made in the meantime.
      set({
        status: "ready",
        schools: saved
          ? [school, ...state.schools.filter((s) => s.slug !== school.slug)]
          : state.schools.filter((s) => s.slug !== school.slug),
      });
    }
    return false;
  } finally {
    setBusy(school.slug, false);
  }
}

/** Retries after a failed load (e.g. the "Try again" button on the Saved page). */
function retry() {
  if (state.status === "error") {
    set({ status: "idle", schools: [] });
    void load();
  }
}

export function useSavedSchools() {
  const current = useSyncExternalStore(
    subscribe,
    () => state,
    () => SERVER_STATE,
  );
  const working = useSyncExternalStore(
    subscribe,
    () => busy,
    () => NOT_BUSY,
  );
  useEffect(() => {
    void load();
  }, []);
  return {
    status: current.status,
    schools: current.schools,
    isSaved: (slug: string) => current.schools.some((s) => s.slug === slug),
    /** Being saved or removed right now. */
    isBusy: (slug: string) => working.includes(slug),
    toggle,
    retry,
  };
}
