"use client";

import { useEffect, useState } from "react";
import { load } from "@/lib/load";

/** The number of schools in the list (GET /api/schools), for the Schools page's stat tile. */
export function SchoolCount() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    load("/api/schools", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data: { schools: unknown[] }) => setCount(data.schools.length))
      .catch((error: unknown) => {
        if (!controller.signal.aborted) console.error(error);
      });
    return () => controller.abort();
  }, []);

  return <>{count ?? "\u2013"}</>;
}
