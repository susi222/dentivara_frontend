"use client";

import { useState, type FormEvent } from "react";

/** Why someone unsubscribed: the same choices on the unsubscribe page and on Profile. */
export const UNSUBSCRIBE_REASONS = [
  { id: "too_many", label: "Too many emails" },
  { id: "not_relevant", label: "Not relevant to me" },
  { id: "not_asked", label: "I didn't ask for these emails" },
  { id: "done_applying", label: "I've finished applying" },
  { id: "other", label: "Something else" },
] as const;
export type UnsubscribeReasonId = (typeof UNSUBSCRIBE_REASONS)[number]["id"];

export const NOTE_MAX = 500;

/**
 * "Would you tell us why?" after unsubscribing: optional, one choice and a short note. Posts
 * { ...extra, reason, note } to `url`.
 */
export function UnsubscribeReason({
  url,
  extra,
}: {
  url: string;
  extra: Record<string, string>;
}) {
  const [reason, setReason] = useState<UnsubscribeReasonId | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!reason) {
      setError("Pick one of the reasons first.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(url, {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...extra,
          reason,
          ...(note.trim() ? { note: note.trim() } : {}),
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setSent(true);
    } catch {
      setError("That didn't send. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <p role="status" className="text-ink-700 mt-4 text-sm">
        Thank you for telling us. It helps us send better emails.
      </p>
    );
  }
  return (
    <form onSubmit={submit} className="mt-4" noValidate>
      <fieldset>
        <legend className="text-ink-950 text-sm font-semibold">
          Would you tell us why? (optional)
        </legend>
        <div className="mt-2 space-y-1">
          {UNSUBSCRIBE_REASONS.map((r) => (
            <label
              key={r.id}
              className="text-ink-800 flex min-h-10 cursor-pointer items-center gap-3 text-sm"
            >
              <input
                type="radio"
                name="reason"
                value={r.id}
                checked={reason === r.id}
                onChange={() => setReason(r.id)}
                className="accent-aqua-700 size-[18px] shrink-0"
              />
              {r.label}
            </label>
          ))}
        </div>
      </fieldset>
      <label
        htmlFor="unsubscribe-note"
        className="text-ink-800 mt-3 block text-sm font-medium"
      >
        Anything else you&apos;d like to tell us? (optional)
      </label>
      <textarea
        id="unsubscribe-note"
        value={note}
        maxLength={NOTE_MAX}
        rows={3}
        onChange={(e) => setNote(e.target.value)}
        className="border-ink-200 text-ink-900 focus:border-aqua-600 mt-1 w-full rounded-xl border bg-white px-3 py-2 text-sm"
      />
      <p className="text-ink-600 text-xs">
        {note.length}/{NOTE_MAX}
      </p>
      {error && (
        <p role="alert" className="mt-2 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="bg-ink-900 hover:bg-ink-800 mt-3 inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold text-white disabled:opacity-60"
      >
        {busy ? "Sending…" : "Send"}
      </button>
    </form>
  );
}
