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
 * while the server is busy (see lib/load.ts); changes are sent once.
 */
export async function api<T = void>(
  path: string,
  init: { method?: string; body?: unknown; signal?: AbortSignal } = {},
): Promise<T> {
  const method = init.method ?? "GET";
  const res =
    method === "GET"
      ? await load(path, { signal: init.signal, cache: "no-store" })
      : await fetch(path, {
          method,
          signal: init.signal,
          cache: "no-store",
          headers:
            init.body === undefined
              ? undefined
              : { "Content-Type": "application/json" },
          body: init.body === undefined ? undefined : JSON.stringify(init.body),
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
