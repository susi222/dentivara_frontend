/** Requests that only read; everything else can change data. */
const READ_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * True when another website is trying to change data through a visitor's browser. Browsers add
 * the Origin header to every such request and pages can't fake it. Requests without one don't
 * come from a web page (e.g. monitoring tools), so they are left to the backend's own checks.
 */
export function isCrossSiteChange(method: string, headers: Headers): boolean {
  if (READ_METHODS.has(method.toUpperCase())) return false;

  const origin = headers.get("origin");
  if (origin === null) return false;

  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    return true; // "null": a sandboxed frame or a local file.
  }
  // Behind a hosting proxy the address the visitor used can be in x-forwarded-host.
  return ![headers.get("host"), headers.get("x-forwarded-host")].some(
    (host) => host?.toLowerCase() === originHost,
  );
}
