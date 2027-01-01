"use client";

import { useEffect, useSyncExternalStore } from "react";

/**
 * Whether the signed-in user is on the Free plan's limits (an applicant on Free; staff have
 * none). The app header sets it from the session (<PlanSync>), so every client component can
 * show locks before asking the server. The server still enforces the limits either way.
 * Until it is set (the first paint) nothing shows as locked.
 */
let limited = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setFreeLimits(value: boolean) {
  if (limited === value) return;
  limited = value;
  listeners.forEach((listener) => listener());
}

/** The same, outside React (e.g. before saving a school). */
export const freeLimitsApply = () => limited;

/** True when the Free plan's limits apply to this user. */
export function useFreeLimits(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => limited,
    () => false,
  );
}

/** Rendered by the app header with the session's answer. */
export function PlanSync({ limited: value }: { limited: boolean }) {
  useEffect(() => setFreeLimits(value), [value]);
  return null;
}
