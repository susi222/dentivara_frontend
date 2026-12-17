"use client";

import { ArrowRight, MailCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { EMAIL_MAX, PASSWORD_RULES } from "@/lib/auth/validation";
import { FormField } from "./form-field";
import { Notice } from "./notice";
import { PasswordChecklist } from "./password-checklist";
import { SubmitButton } from "./submit-button";

type Field = "email" | "code" | "password" | "confirmPassword";
type Errors = Partial<Record<Field, string[]>>;

const RULE_MESSAGES = new Set<string>(
  PASSWORD_RULES.map((rule) => rule.message),
);
const OFFLINE =
  "We couldn't reach the server. Check your connection and try again.";

/**
 * "Forgot password", in two steps:
 * 1. The user enters their email and the backend emails a 6-digit code
 *    (POST /api/auth/forgot-password). The answer is the same whether or not the email has an
 *    account, so the page never says which.
 * 2. The user enters the code and a new password (POST /api/auth/reset-password), then logs in.
 */
export function ForgotPasswordForm() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [sentMessage, setSentMessage] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [resent, setResent] = useState(false);
  const [pending, setPending] = useState(false);
  const [password, setPassword] = useState("");
  const [tried, setTried] = useState(false);

  /** Asks for a code; true when the request was accepted. */
  async function requestCode(address: string): Promise<boolean> {
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: address }),
      });
      const data: { message?: string; errors?: Errors } = await res
        .json()
        .catch(() => ({}));
      if (res.ok && data.message) {
        setSentMessage(data.message);
        return true;
      }
      if (data.errors) setErrors(data.errors);
      else setMessage("Something went wrong. Please try again.");
    } catch {
      setMessage(OFFLINE);
    }
    return false;
  }

  async function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(
      new FormData(event.currentTarget).get("email") ?? "",
    ).trim();
    setEmail(value);
    setMessage(null);
    if (!value) {
      setErrors({ email: ["Email is required."] });
      return;
    }
    setErrors({});
    setPending(true);
    if (await requestCode(value)) setStep("code");
    setPending(false);
  }

  async function resend() {
    setMessage(null);
    setResent(false);
    setPending(true);
    if (await requestCode(email)) setResent(true);
    setPending(false);
  }

  async function submitCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTried(true);
    setResent(false);
    setMessage(null);
    const form = new FormData(event.currentTarget);
    const body = {
      email,
      code: String(form.get("code") ?? "").replace(/\s+/g, ""),
      password: String(form.get("password") ?? ""),
      confirmPassword: String(form.get("confirmPassword") ?? ""),
    };
    // The same checks as the backend, for an instant answer.
    const local: Errors = {};
    if (!body.code) local.code = ["Enter the code from the email."];
    else if (!/^\d{6}$/.test(body.code)) local.code = ["The code is 6 digits."];
    const unmet = PASSWORD_RULES.filter((rule) => !rule.test(body.password));
    if (unmet.length) local.password = unmet.map((rule) => rule.message);
    if (!body.confirmPassword) {
      local.confirmPassword = ["Please confirm your new password."];
    } else if (body.password !== body.confirmPassword) {
      local.confirmPassword = ["Passwords do not match."];
    }
    setErrors(local);
    if (Object.keys(local).length) return;

    setPending(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        router.push("/login?reset=1");
        return;
      }
      const data: { errors?: Errors; code?: string; message?: string } =
        await res.json().catch(() => ({}));
      if (data.code === "invalid_code") {
        setErrors({ code: [data.message ?? "That code didn't work."] });
      } else if (data.errors) {
        setErrors(data.errors);
      } else {
        setMessage("Something went wrong. Please try again.");
      }
    } catch {
      setMessage(OFFLINE);
    }
    setPending(false);
  }

  if (step === "email") {
    return (
      <form onSubmit={submitEmail} noValidate className="space-y-4">
        {message && <Notice tone="error">{message}</Notice>}
        <FormField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={EMAIL_MAX}
          defaultValue={email}
          hint="The email address you use to log in."
          errors={errors.email}
        />
        <SubmitButton
          pending={pending}
          label="Send code"
          pendingLabel="Sending…"
        />
        <p className="text-ink-600 text-center text-sm">
          Remembered it?{" "}
          <Link
            href="/login"
            className="group text-aqua-700 hover:text-ink-900 inline-flex min-h-6 items-center gap-1 font-semibold underline-offset-4 hover:underline"
          >
            Back to log in
            <ArrowRight
              aria-hidden="true"
              className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </Link>
        </p>
      </form>
    );
  }

  const passwordErrors = errors.password;
  return (
    <form onSubmit={submitCode} noValidate className="space-y-3">
      <div className="border-aqua-100 bg-aqua-50/60 flex gap-3 rounded-xl border px-4 py-3">
        <MailCheck
          aria-hidden="true"
          className="text-aqua-700 mt-0.5 size-5 shrink-0"
        />
        <div className="text-ink-700 text-sm leading-relaxed">
          <p role="status" className="text-ink-950 font-semibold">
            Check your email
          </p>
          <p>
            <span>{sentMessage}</span> Sent to{" "}
            <span className="text-ink-900 font-medium">{email}</span>. Not
            there? Check your spam folder.
          </p>
        </div>
      </div>
      {message && <Notice tone="error">{message}</Notice>}
      {resent && <Notice tone="success">We&apos;ve sent a new code.</Notice>}
      <FormField
        id="code"
        label="6-digit code"
        autoComplete="one-time-code"
        inputMode="numeric"
        maxLength={7}
        errors={errors.code}
      />
      {/* Laid out like sign-up: the two passwords side by side, the rules on one line. */}
      <div className="space-y-2">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="password"
            label="New password"
            type="password"
            autoComplete="new-password"
            errors={passwordErrors?.filter(
              (error) => !RULE_MESSAGES.has(error),
            )}
            invalid={Boolean(passwordErrors?.length)}
            describedById="password-rules"
            onValueChange={setPassword}
          />
          <FormField
            id="confirmPassword"
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            errors={errors.confirmPassword}
          />
        </div>
        <PasswordChecklist
          id="password-rules"
          inline
          value={password}
          showUnmet={tried}
        />
      </div>
      <SubmitButton
        pending={pending}
        label="Reset password"
        pendingLabel="Saving…"
      />
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <button
          type="button"
          onClick={resend}
          disabled={pending}
          className="text-aqua-700 font-semibold underline-offset-4 hover:underline disabled:opacity-50"
        >
          Send a new code
        </button>
        <button
          type="button"
          onClick={() => {
            setStep("email");
            setErrors({});
            setMessage(null);
            setResent(false);
          }}
          className="text-ink-700 hover:text-aqua-700 font-semibold"
        >
          Use a different email
        </button>
      </div>
    </form>
  );
}
