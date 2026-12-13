/**
 * Where to go after logging in, from the login page's `?next=` (set when a signed-out visitor
 * opened a protected page). Only a path on this site is accepted, so the link can't be used
 * to send someone to another website after they sign in ("//evil.com", "https://…",
 * "/\evil.com" and the like all fall back to the dashboard).
 */
export function safeNextPath(next: string | null | undefined): string | null {
  if (!next || next.length > 2048) return null;
  if (!next.startsWith("/") || next.startsWith("//")) return null;
  if (/[\\\u0000-\u001f]/.test(next)) return null;
  // Parse against a dummy origin: anything that escapes it is not a path on this site.
  const url = new URL(next, "https://dentivara.invalid");
  if (url.origin !== "https://dentivara.invalid") return null;
  // Back to the login or sign-up page would be a loop.
  if (["/login", "/register"].includes(url.pathname)) return null;
  return `${url.pathname}${url.search}${url.hash}`;
}
