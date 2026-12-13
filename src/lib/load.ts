/**
 * Loading data while the server may be busy. A read that fails for a temporary reason (no
 * connection, or a 5xx such as the backend's 503 "database busy") is tried again, so a busy
 * moment usually goes unnoticed. Only for reads (GET): repeating a change could apply it twice.
 */

/** Waits before the 2nd and 3rd try, in ms: three tries in all. */
export const RETRY_DELAYS_MS = [1_000, 2_500];
/** A read slower than this also shows the "still loading" message. */
export const SLOW_AFTER_MS = 6_000;

const TEMPORARY = new Set([500, 502, 503, 504]);

// How many reads are being retried or are slow right now, for <ServerBusyStatus>.
const listeners = new Set<() => void>();
let waiting = 0;

function changeWaiting(by: number) {
  waiting += by;
  listeners.forEach((listener) => listener());
}

export function subscribeToWaiting(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const isWaiting = () => waiting > 0;

/** Resolves after `ms`, or rejects at once if the page stops needing the data. */
function pause(ms: number, signal?: AbortSignal | null) {
  return new Promise<void>((resolve, reject) => {
    const stop = () => {
      clearTimeout(timer);
      reject(signal?.reason);
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", stop);
      resolve();
    }, ms);
    if (signal?.aborted) stop();
    else signal?.addEventListener("abort", stop, { once: true });
  });
}

/**
 * fetch() for reads, with up to three tries. Returns the last response (which may still be an
 * error) or throws the last network error, like fetch itself.
 */
export async function load(
  path: string,
  init: { signal?: AbortSignal; cache?: RequestCache } = {},
): Promise<Response> {
  let counted = false;
  const showWaiting = () => {
    if (counted) return;
    counted = true;
    changeWaiting(1);
  };
  const slow = setTimeout(showWaiting, SLOW_AFTER_MS);

  try {
    for (let attempt = 0; ; attempt++) {
      const last = attempt === RETRY_DELAYS_MS.length;
      try {
        const res = await fetch(path, init);
        if (last || !TEMPORARY.has(res.status)) return res;
      } catch (error) {
        if (last || init.signal?.aborted) throw error;
      }
      showWaiting();
      await pause(RETRY_DELAYS_MS[attempt], init.signal);
    }
  } finally {
    clearTimeout(slow);
    if (counted) changeWaiting(-1);
  }
}
