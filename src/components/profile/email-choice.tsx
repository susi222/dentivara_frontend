"use client";

import { Mail } from "lucide-react";
import { useEffect, useState } from "react";
import { UnsubscribeReason } from "@/components/emails/unsubscribe-reason";
import { SaveIndicator } from "@/components/status/save-indicator";
import { redirectToLogin } from "@/lib/auth/client";
import { load } from "@/lib/load";

/**
 * On the Profile page: the optional emails (tips and updates), on or off. Turning them off
 * asks why (optional). Account and payment emails (sign-in codes, receipts, renewal
 * reminders) are always sent.
 */
export function EmailChoice() {
  const [on, setOn] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  // "Saved" once a change went through (QA bug 22).
  const [savedOnce, setSavedOnce] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Set after turning them off: the record the optional reason is saved to.
  const [unsubscribeId, setUnsubscribeId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    load("/api/account/emails", {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (res) => {
        if (res.status === 401) {
          redirectToLogin();
          return;
        }
        if (res.ok) setOn((await res.json()).marketingEmails === true);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Couldn't load this setting.");
      });
    return () => controller.abort();
  }, []);

  async function change(value: boolean) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/account/emails", {
        method: "PUT",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ marketingEmails: value }),
      });
      if (res.status === 401) {
        redirectToLogin();
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json().catch(() => ({}));
      setOn(value);
      setSavedOnce(true);
      setUnsubscribeId(
        !value && typeof data.unsubscribeId === "string"
          ? data.unsubscribeId
          : null,
      );
    } catch {
      setError("That didn't save. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      aria-labelledby="email-choice-title"
      className="border-ink-100 shadow-soft rounded-2xl border bg-white p-5 sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="bg-aqua-50 text-aqua-700 flex size-10 shrink-0 items-center justify-center rounded-xl">
          <Mail aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2
            id="email-choice-title"
            className="text-ink-950 text-lg font-semibold tracking-tight"
          >
            Emails
          </h2>
          <label className="text-ink-800 mt-3 flex cursor-pointer items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={on === true}
              disabled={on === null || busy}
              onChange={(e) => change(e.target.checked)}
              className="accent-aqua-700 mt-0.5 size-[18px] shrink-0"
            />
            <span>Send me tips and updates by email</span>
          </label>
          <SaveIndicator
            state={busy ? "saving" : savedOnce && !error ? "saved" : "idle"}
            className="mt-1"
          />
          <p className="text-ink-600 mt-2 text-xs">
            Emails about your account and payments (sign-in codes, receipts,
            renewal reminders) are always sent.
          </p>
          {error && (
            <p role="alert" className="mt-2 text-sm font-medium text-red-700">
              {error}
            </p>
          )}
          {unsubscribeId && on === false && (
            <UnsubscribeReason
              key={unsubscribeId}
              url="/api/account/emails/reason"
              extra={{ unsubscribeId }}
            />
          )}
        </div>
      </div>
    </section>
  );
}
