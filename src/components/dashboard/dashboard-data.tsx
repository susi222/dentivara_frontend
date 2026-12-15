"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useSavedSchools } from "@/components/schools/saved-schools";
import {
  nextDeadlines,
  type NextDeadline,
} from "@/lib/dashboard/next-deadlines";
import { api } from "@/lib/profile/api";
import type { Application, Profile, Readiness } from "@/lib/profile/types";
import type { SchoolSummary } from "@/lib/schools/types";

export type DashboardData = {
  profile: Profile;
  readiness: Readiness;
  applications: Application[];
  saved: SchoolSummary[];
  deadlines: { yours: NextDeadline[]; others: NextDeadline[] };
};

type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; data: DashboardData };

type Loaded = Pick<DashboardData, "profile" | "readiness" | "applications"> & {
  schools: SchoolSummary[];
};

const DashboardContext = createContext<State>({ status: "loading" });

/**
 * Loads everything the dashboard shows once, for the tiles in the banner and the cards below
 * it. Coming back to the page loads it again, so it always matches the other pages.
 */
export function DashboardProvider({ children }: { children: ReactNode }) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [failed, setFailed] = useState(false);
  const saved = useSavedSchools();

  useEffect(() => {
    // "Account created" stays on screen for this visit but doesn't return on refresh.
    const url = new URL(window.location.href);
    if (url.searchParams.has("welcome")) {
      url.searchParams.delete("welcome");
      window.history.replaceState(null, "", url);
    }

    const controller = new AbortController();
    const { signal } = controller;
    Promise.all([
      api<{ profile: Profile; readiness: Readiness }>("/api/profile", {
        signal,
      }),
      api<{ applications: Application[] }>("/api/applications", { signal }),
      // Only used to fill up the deadlines, so the dashboard works without it.
      api<{ schools: SchoolSummary[] }>("/api/schools", { signal }).catch(
        () => ({ schools: [] }),
      ),
    ])
      .then(([{ profile, readiness }, { applications }, { schools }]) => {
        if (signal.aborted) return;
        setLoaded({ profile, readiness, applications, schools });
        setFailed(false);
      })
      .catch((error: unknown) => {
        if (signal.aborted) return;
        console.error(error);
        setFailed(true);
      });
    return () => controller.abort();
  }, []);

  const state = useMemo<State>(() => {
    if (failed || saved.status === "error") return { status: "error" };
    if (!loaded || saved.status !== "ready") return { status: "loading" };
    const { schools, ...rest } = loaded;
    return {
      status: "ready",
      data: {
        ...rest,
        saved: saved.schools,
        deadlines: nextDeadlines(loaded.applications, saved.schools, schools),
      },
    };
  }, [failed, loaded, saved.status, saved.schools]);

  return <DashboardContext value={state}>{children}</DashboardContext>;
}

export function useDashboard(): State {
  return useContext(DashboardContext);
}
