"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useState, type ReactNode } from "react";
import { legal } from "@/content/legal";
import { submitAuthForm } from "@/lib/auth/client";
import { safeNextPath } from "@/lib/auth/next-path";
import {
  EMAIL_MAX,
  loginSchema,
  type AuthFormState,
} from "@/lib/auth/validation";
import { FormField } from "./form-field";
import { Notice } from "./notice";
import { SubmitButton } from "./submit-button";
import { useLiveValidation } from "./use-live-validation";

/** `notice`: a status message (e.g. "logged out") shown until a login error replaces it. */
export function LoginForm({ notice }: { notice?: ReactNode }) {
  const router = useRouter();
  const [state, action, pending] = useActionState<AuthFormState, FormData>(
    async (_previous, formData) => {
      const error = await submitAuthForm("/api/auth/login", formData);
      // They signed up but never entered the emailed code: no account yet, so back to it.
      if (error?.code === "verify_email") {
        router.push("/verify-email");
        return {};
      }
      if (error) return error;
      // Back to the page they were sent here from (?next=), if it's a page on this site;
      // otherwise the dashboard. Every account signs in here; the proxy sends admins on to
      // /admin.
      const next = safeNextPath(
        new URLSearchParams(window.location.search).get("next"),
      );
      router.push(next ?? "/dashboard");
      return {};
    },
    {},
  );
  const { catchUp, ...form } = useLiveValidation(loginSchema, state, action);

  return (
    // onSubmit validates first, then calls `action`, which posts the form to the backend API.
    <form
      action={action}
      onSubmit={form.onSubmit}
      ref={catchUp}
      onChange={form.onChange}
      onBlur={form.onBlur}
      noValidate
      className="space-y-3"
    >
      {state.code === "account_closing" ? (
        <KeepAccountChoice message={state.message} deleteOn={state.deleteOn} />
      ) : state.code === "account_locked" ? (
        <AccountLocked />
      ) : state.message ? (
        <Notice tone="error">{state.message}</Notice>
      ) : (
        notice
      )}
      <FormField
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        inputMode="email"
        autoCapitalize="none"
        spellCheck={false}
        maxLength={EMAIL_MAX}
        defaultValue={state.values?.email}
        errors={form.errorsFor("email")}
      />
      <FormField
        id="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        errors={form.errorsFor("password")}
      />
      <p className="-mt-1 text-right text-sm">
        <Link
          href="/forgot-password"
          className="text-aqua-700 font-semibold underline-offset-4 hover:underline"
        >
          Forgot password?
        </Link>
      </p>
      <SubmitButton
        pending={pending}
        label="Log in"
        pendingLabel="Logging in…"
      />
    </form>
  );
}

/** Too many failed sign-ins: the account stays locked until they reset the password. */
function AccountLocked() {
  return (
    <div
      role="alert"
      className="border-coral-500/30 bg-coral-100/40 space-y-3 rounded-xl border p-4 text-sm"
    >
      <p className="text-ink-950 font-semibold">
        Your account has been locked after too many failed sign-in attempts.
      </p>
      <p className="text-ink-700">
        Reset your password to unlock it. We&apos;ll email you a 6-digit code.
        Need help? Contact{" "}
        <a
          href={`mailto:${legal.supportEmail}`}
          className="text-aqua-700 font-semibold underline-offset-4 hover:underline"
        >
          {legal.supportEmail}
        </a>
        .
      </p>
      <Link
        href="/forgot-password"
        className="bg-aqua-700 inline-flex min-h-10 items-center rounded-full px-4 font-semibold text-white hover:opacity-90"
      >
        Reset my password
      </Link>
    </div>
  );
}

/**
 * Logged in to an account they deleted (still in its grace period): keep it, or let the
 * deletion go ahead. Nothing changes until they choose.
 */
function KeepAccountChoice({
  message,
  deleteOn,
}: {
  message?: string;
  deleteOn?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function keep() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/keep-account", { method: "POST" });
      if (res.ok) {
        router.push("/dashboard?restored=1");
        return;
      }
      setError(
        res.status === 401
          ? "That took too long. Please log in again."
          : "Something went wrong. Please try again.",
      );
    } catch {
      setError(
        "We couldn't reach the server. Check your connection and try again.",
      );
    }
    setBusy(false);
  }

  async function letItGo() {
    setBusy(true);
    // Ends the short login; the deletion stays as it was.
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    const day = deleteOn?.slice(0, 10) ?? "1";
    // A full page load, so the login form starts afresh.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`/login?deleted=${day}`);
  }

  return (
    <div
      role="alert"
      className="border-coral-500/30 bg-coral-100/40 space-y-3 rounded-xl border p-4 text-sm"
    >
      <p className="text-ink-950 font-semibold">{message}</p>
      <p className="text-ink-700">
        Keeping it cancels the deletion, with everything in it as you left it.
      </p>
      {error && <p className="text-coral-700 font-medium">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={keep}
          disabled={busy}
          className="bg-aqua-700 inline-flex min-h-10 items-center rounded-full px-4 font-semibold text-white hover:opacity-90 disabled:opacity-50"
        >
          Keep my account
        </button>
        <button
          type="button"
          onClick={letItGo}
          disabled={busy}
          className="border-ink-200 text-ink-800 hover:border-coral-500 inline-flex min-h-10 items-center rounded-full border bg-white px-4 font-semibold disabled:opacity-50"
        >
          Continue with deletion
        </button>
      </div>
    </div>
  );
}
