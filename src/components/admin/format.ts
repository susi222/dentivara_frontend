/** "First Last", or whichever of the two the user has entered. */
export function displayName(profile: { firstName: string; lastName: string }) {
  return [profile.firstName, profile.lastName].filter(Boolean).join(" ");
}

/** "Nov 28, 2026" */
export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * A plan's day ("Jan 24, 2027"). Plans are counted on UTC days (a plan runs to the end of its
 * last day, UTC), so the day reads the same wherever the reader is.
 */
export function formatDay(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** "Just now", "5 minutes ago", "3 hours ago", "Yesterday", "4 days ago", then a date; "Never". */
export function timeAgo(iso: string | null, now = new Date()): string {
  if (!iso) return "Never";
  const minutes = Math.floor(
    (now.getTime() - new Date(iso).getTime()) / 60_000,
  );
  if (minutes < 1) return "Just now";
  if (minutes < 60)
    return `${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  return formatDate(iso);
}
