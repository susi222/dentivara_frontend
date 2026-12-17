import { redirectToLogin } from "@/lib/auth/client";
import { load } from "@/lib/load";

/** Field errors from a 400 response: { field: [message, ...] }. */
export type FieldErrors = Record<string, string[] | undefined>;

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly fieldErrors: FieldErrors | null,
  ) {
    super(`Request failed (${status})`);
  }
}

/**
 * Calls a JSON API route. A 401 (session ended) sends the user to the login page; other
 * failures throw an ApiError, carrying field errors for 400 responses. Reads are tried again
 * while the server is busy (see lib/load.ts); changes are sent once, and finish even if the user
 * refreshes or leaves the page straight after (a tick shown at once must not be lost).
 */
export async function api<T = void>(
  path: string,
  init: { method?: string; body?: unknown; signal?: AbortSignal } = {},
): Promise<T> {
  const method = init.method ?? "GET";
  const body = init.body === undefined ? undefined : JSON.stringify(init.body);
  const res =
    method === "GET"
      ? await load(path, { signal: init.signal, cache: "no-store" })
      : await fetch(path, {
          method,
          signal: init.signal,
          cache: "no-store",
          // Browsers allow up to 64 KB of such requests in flight; changes are far smaller.
          keepalive: (body?.length ?? 0) < 32_000,
          headers:
            body === undefined
              ? undefined
              : { "Content-Type": "application/json" },
          body,
        });
  if (res.status === 401) {
    redirectToLogin();
    // Never resolves: the page is navigating away.
    return new Promise<T>(() => {});
  }
  if (!res.ok) {
    const data: { errors?: FieldErrors; code?: string } = await res
      .json()
      .catch(() => ({}));
    if (res.status === 403 && data.code === "email_unverified") {
      // Signed up but hasn't entered the emailed code yet.
      // A full page load, like redirectToLogin.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/verify-email");
      return new Promise<T>(() => {});
    }
    throw new ApiError(res.status, data.errors ?? null);
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}
