"use client";

import { MailCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { logOut, redirectToLogin } from "@/lib/auth/client";
import { CodeInput } from "./code-input";
import { Notice } from "./notice";
import { SubmitButton } from "./submit-button";

const OFFLINE =
  "We couldn't reach the server. Check your connection and try again.";
/** Seconds before "Send a new code" can be pressed again. */
const RESEND_WAIT = 60;

/**
 * Right after sign-up: the applicant enters the 6-digit code emailed to them
 * (POST /api/auth/verify-email); that makes their account and opens their dashboard. They can
 * ask for a new code (POST /api/auth/resend-verification), or start again if they used the
 * wrong email. `pending`: no account exists yet (the usual case); otherwise it's an older
 * account, made before sign-up waited for the code, that is signed in but unconfirmed.
 */
export function VerifyEmailForm({
  email,
  pending: noAccountYet = false,
}: {
  email: string;
  pending?: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | undefined>();
  const [message, setMessage] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);
  const [pending, setPending] = useState(false);
  const [verified, setVerified] = useState(false);
  // The sign-up email was just sent, so the first new code waits a minute too.
  const [wait, setWait] = useState(RESEND_WAIT);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = window.setTimeout(() => setWait((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [wait]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await check(
      String(new FormData(event.currentTarget).get("code") ?? "").replace(
        /\s+/g,
        "",
      ),
    );
  }

  /** Checks the code: from the button, or on its own as soon as all six boxes are filled. */
  async function check(code: string) {
    if (pending) return;
    setMessage(null);
    if (!code) return setError("Enter the code from the email.");
    if (!/^\d{6}$/.test(code)) return setError("The code is 6 digits.");
    setError(undefined);

    setPending(true);
    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      if (res.status === 401) return redirectToLogin();
      if (res.ok) {
        setVerified(true);
        router.push("/dashboard?welcome=1");
        return;
      }
      const data: {
        message?: string;
        errors?: { code?: string[] };
      } = await res.json().catch(() => ({}));
      setError(
        data.message ??
          data.errors?.code?.[0] ??
          "Something went wrong. Please try again.",
      );
    } catch {
      setMessage({ tone: "error", text: OFFLINE });
    }
    setPending(false);
  }

  async function resend() {
    setMessage(null);
    setError(undefined);
    setPending(true);
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
      });
      if (res.status === 401) return redirectToLogin();
      const data: { message?: string } = await res.json().catch(() => ({}));
      setMessage({
        tone: res.ok ? "success" : "error",
        text: data.message ?? "Something went wrong. Please try again.",
      });
      if (res.ok) setWait(RESEND_WAIT);
    } catch {
      setMessage({ tone: "error", text: OFFLINE });
    }
    setPending(false);
  }

  async function useAnotherEmail() {
    setPending(true);
    try {
      // Cancels the sign-up waiting for its code, or signs out of the unconfirmed account.
      if (noAccountYet) await fetch("/api/auth/signup", { method: "DELETE" });
      else await logOut();
    } catch {
      setMessage({ tone: "error", text: OFFLINE });
      setPending(false);
      return;
    }
    // A full page load, like the profile menu's Log out.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/register");
  }

  if (verified) {
    return (
      <div className="space-y-4">
        <Notice tone="success">
          Your email is confirmed. Opening your dashboard…
        </Notice>
        <a
          href="/dashboard?welcome=1"
          className="bg-aqua-700 hover:bg-ink-900 inline-flex min-h-11 w-full items-center justify-center rounded-full px-5 text-sm font-semibold text-white"
        >
          Continue to your dashboard
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="border-aqua-100 bg-aqua-50/60 flex gap-3 rounded-xl border px-4 py-3">
        <MailCheck
          aria-hidden="true"
          className="text-aqua-700 mt-0.5 size-5 shrink-0"
        />
        <div className="text-ink-700 text-sm leading-relaxed">
          <p className="text-ink-950 font-semibold">Check your email</p>
          <p>
            We sent a 6-digit code to{" "}
            <span className="text-ink-900 font-medium break-all">{email}</span>.
            It works for 30 minutes. Not there? Check your spam folder.
          </p>
        </div>
      </div>
      {message && <Notice tone={message.tone}>{message.text}</Notice>}
      <CodeInput
        id="code"
        errors={error ? [error] : undefined}
        onComplete={(code) => void check(code)}
      />
      <SubmitButton
        pending={pending}
        label="Confirm email"
        pendingLabel="Checking…"
      />
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <button
          type="button"
          onClick={resend}
          disabled={pending || wait > 0}
          className="text-aqua-700 min-h-10 font-semibold underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
        >
          {wait > 0 ? `Send a new code in ${wait}s` : "Send a new code"}
        </button>
        <button
          type="button"
          onClick={useAnotherEmail}
          disabled={pending}
          className="text-ink-600 hover:text-ink-900 min-h-10 font-semibold underline-offset-4 hover:underline disabled:opacity-50"
        >
          Wrong email? Sign up again
        </button>
      </div>
    </form>
  );
}
