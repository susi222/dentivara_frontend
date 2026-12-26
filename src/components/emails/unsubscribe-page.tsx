"use client";

import { CircleCheck, MailX } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { UnsubscribeReason } from "./unsubscribe-reason";

type State =
  | { step: "loading" }
  | { step: "invalid"; message: string }
  | { step: "ask"; email: string }
  | { step: "done"; email: string; unsubscribeId: string }
  | { step: "already"; email: string }
  | { step: "again"; email: string };

const INVALID =
  "This unsubscribe link isn't valid. You can turn these emails off on your Profile.";

async function post(path: string, body: unknown) {
  const res = await fetch(path, {
    method: "POST",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}

/**
 * The page the unsubscribe link in a tips email opens: one click turns the emails off at once
 * (no sign-in), then an optional "why?" and a way to subscribe again.
 */
export function UnsubscribePage() {
  const token = useSearchParams().get("t") ?? "";
  // No token in the link: nothing to look up.
  const [state, setState] = useState<State>(() =>
    token ? { step: "loading" } : { step: "invalid", message: INVALID },
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    fetch(`/api/emails/unsubscribe?t=${encodeURIComponent(token)}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setState({ step: "invalid", message: data.error ?? INVALID });
          return;
        }
        setState(
          data.subscribed
            ? { step: "ask", email: data.email }
            : { step: "already", email: data.email },
        );
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setState({
            step: "invalid",
            message: "We couldn't reach the server. Check your connection.",
          });
        }
      });
    return () => controller.abort();
  }, [token]);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch {
      setError("That didn't work. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const unsubscribeNow = (email: string) =>
    run(async () => {
      const data = await post("/api/emails/unsubscribe", { t: token });
      setState({ step: "done", email, unsubscribeId: data.unsubscribeId });
    });
  const subscribeAgain = (email: string) =>
    run(async () => {
      await post("/api/emails/resubscribe", { t: token });
      setState({ step: "again", email });
    });

  const card =
    "border-ink-100 shadow-soft mx-auto max-w-xl rounded-3xl border bg-white p-6 sm:p-8";
  const primary =
    "bg-ink-900 hover:bg-ink-800 inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold text-white disabled:opacity-60";
  const quiet =
    "text-ink-700 hover:text-ink-950 text-sm font-semibold underline underline-offset-2 disabled:opacity-60";
  const alert = error && (
    <p role="alert" className="mt-3 text-sm font-medium text-red-700">
      {error}
    </p>
  );

  if (state.step === "loading") {
    return (
      <div
        aria-hidden="true"
        className="border-ink-100 mx-auto h-56 max-w-xl animate-pulse rounded-3xl border bg-white"
      />
    );
  }
  if (state.step === "invalid") {
    return (
      <div className={card}>
        <h1 className="text-ink-950 text-2xl font-semibold">Unsubscribe</h1>
        <p role="alert" className="text-ink-700 mt-3">
          {state.message}
        </p>
        <Link href="/profile" className={`${primary} mt-5`}>
          Go to my Profile
        </Link>
      </div>
    );
  }
  if (state.step === "ask") {
    return (
      <div className={card}>
        <MailX aria-hidden="true" className="text-aqua-700 size-8" />
        <h1 className="text-ink-950 mt-3 text-2xl font-semibold">
          Unsubscribe from tips and updates?
        </h1>
        <p className="text-ink-700 mt-3">
          For <strong>{state.email}</strong>. You&apos;ll still get emails about
          your account and payments, such as sign-in codes and receipts.
        </p>
        {alert}
        <button
          type="button"
          onClick={() => unsubscribeNow(state.email)}
          disabled={busy}
          className={`${primary} mt-5`}
        >
          {busy ? "Unsubscribing…" : "Unsubscribe"}
        </button>
      </div>
    );
  }
  if (state.step === "done") {
    return (
      <div className={card}>
        <CircleCheck aria-hidden="true" className="size-8 text-emerald-600" />
        <h1 className="text-ink-950 mt-3 text-2xl font-semibold">
          You&apos;re unsubscribed
        </h1>
        <p role="status" className="text-ink-700 mt-3">
          <strong>{state.email}</strong> won&apos;t get tips and updates any
          more. This took effect straight away.
        </p>
        <UnsubscribeReason
          url="/api/emails/unsubscribe/reason"
          extra={{ t: token, unsubscribeId: state.unsubscribeId }}
        />
        <div className="border-ink-100 mt-6 border-t pt-4">
          {alert}
          <button
            type="button"
            onClick={() => subscribeAgain(state.email)}
            disabled={busy}
            className={quiet}
          >
            Changed your mind? Subscribe again
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className={card}>
      <CircleCheck aria-hidden="true" className="size-8 text-emerald-600" />
      <h1 className="text-ink-950 mt-3 text-2xl font-semibold">
        {state.step === "again"
          ? "You're subscribed again"
          : "You're already unsubscribed"}
      </h1>
      <p role="status" className="text-ink-700 mt-3">
        {state.step === "again"
          ? `${state.email} will get tips and updates again.`
          : `${state.email} doesn't get tips and updates.`}{" "}
        You can change this any time on your Profile.
      </p>
      {alert}
      {state.step === "already" && (
        <button
          type="button"
          onClick={() => subscribeAgain(state.email)}
          disabled={busy}
          className={`${quiet} mt-4`}
        >
          Subscribe again
        </button>
      )}
    </div>
  );
}
