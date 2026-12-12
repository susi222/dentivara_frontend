"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

/** Address segments that identify a person, replaced before a page view is sent. */
const PRIVATE_SEGMENTS: readonly [RegExp, string][] = [
  [/^\/admin\/users\/[^/]+/, "/admin/users/[id]"],
];

/**
 * Removes anything personal from a page address before Vercel Analytics records it: the
 * query string and hash (search text, notices) and user IDs in admin addresses. The Privacy
 * Policy promises the counts are anonymous, so keep this in step with it.
 */
export function anonymiseUrl(url: string): string {
  const parsed = new URL(url);
  let path = parsed.pathname;
  for (const [pattern, replacement] of PRIVATE_SEGMENTS) {
    path = path.replace(pattern, replacement);
  }
  return `${parsed.origin}${path}`;
}

/** Vercel Web Analytics: cookieless page-view counts, only active on Vercel deployments. */
export function SiteAnalytics() {
  return (
    <Analytics
      beforeSend={(event: BeforeSendEvent) => ({
        ...event,
        url: anonymiseUrl(event.url),
      })}
    />
  );
}
