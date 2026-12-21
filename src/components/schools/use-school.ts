"use client";

import { useEffect, useState } from "react";
import { redirectToLogin } from "@/lib/auth/client";
import { load } from "@/lib/load";
import type { SchoolDetail, SchoolSummary } from "@/lib/schools/types";

export type LockedSchool = Pick<
  SchoolSummary,
  "slug" | "name" | "university" | "city" | "state" | "programType"
>;

type Loaded =
  | { slug: string; status: "ready"; school: SchoolDetail }
  | { slug: string; status: "notFound" }
  /** The Free plan doesn't include this school: only its name and place. */
  | { slug: string; status: "locked"; school: LockedSchool }
  | { slug: string; status: "error" };

export type SchoolState =
  Loaded | { slug: null; status: "idle" } | { slug: string; status: "loading" };

/** Loads one school's details from GET /api/schools/:slug. `null` loads nothing. */
export function useSchool(slug: string | null): SchoolState {
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  useEffect(() => {
    if (!slug) return;
    const controller = new AbortController();
    load(`/api/schools/${encodeURIComponent(slug)}`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        if (res.status === 401) {
          redirectToLogin(); // session expired
          return;
        }
        if (res.status === 402) {
          const data: { school: LockedSchool } = await res.json();
          setLoaded({ slug, status: "locked", school: data.school });
          return;
        }
        if (res.status === 404) {
          setLoaded({ slug, status: "notFound" });
          return;
        }
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        const data: { school: SchoolDetail } = await res.json();
        setLoaded({ slug, status: "ready", school: data.school });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error(error);
        setLoaded({ slug, status: "error" });
      });
    return () => controller.abort();
  }, [slug]);

  if (!slug) return { slug: null, status: "idle" };
  if (loaded?.slug !== slug) return { slug, status: "loading" };
  return loaded;
}
