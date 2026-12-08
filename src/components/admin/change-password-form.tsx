"use client";

import { KeyRound, LockKeyhole } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Notice } from "@/components/auth/notice";
import { Input } from "./staff-manager";

type Errors = Partial<
  Record<"currentPassword" | "newPassword" | "confirmPassword", string[]>
>;

/** Changes the signed-in user's password (POST /api/auth/password). */
export function ChangePasswordForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "failed">(
    "idle",
  );

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("saving");
    setErrors({});
    try {
      const res = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (res.ok) {
        form.reset();
        setStatus("saved");
        return;
      }
      const data: { errors?: Errors } = await res.json().catch(() => ({}));
      setErrors(data.errors ?? {});
      setStatus(data.errors ? "idle" : "failed");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <section
      aria-labelledby="password-heading"
      className="border-ink-100 max-w-lg rounded-3xl border bg-white p-5 shadow-[0_16px_40px_-24px_rgb(11_61_53/0.5)] sm:p-6"
    >
      <h2
        id="password-heading"
        className="font-display text-ink-950 flex items-center gap-2 text-2xl font-semibold tracking-tight"
      >
        <KeyRound aria-hidden="true" className="text-aqua-700 size-6" />
        Change password
      </h2>
      {status === "saved" && (
        <div className="mt-4">
          <Notice tone="success">Your password has been changed.</Notice>
        </div>
      )}
      {status === "failed" && (
        <div className="mt-4">
          <Notice tone="error">That didn&apos;t work. Please try again.</Notice>
        </div>
      )}
      <form onSubmit={submit} noValidate className="mt-5 space-y-4">
        <Input
          name="currentPassword"
          label="Current password"
          type="password"
          icon={LockKeyhole}
          errors={errors.currentPassword}
          autoComplete="current-password"
        />
        <Input
          name="newPassword"
          label="New password"
          type="password"
          icon={LockKeyhole}
          errors={errors.newPassword}
          hint="At least 8 characters, with a letter and a number."
          autoComplete="new-password"
        />
        <Input
          name="confirmPassword"
          label="Confirm new password"
          type="password"
          icon={LockKeyhole}
          errors={errors.confirmPassword}
          autoComplete="new-password"
        />
        <button
          type="submit"
          disabled={status === "saving"}
          className="bg-aqua-700 hover:bg-ink-900 inline-flex min-h-11 items-center justify-center rounded-full px-6 text-sm font-semibold text-white disabled:opacity-60"
        >
          {status === "saving" ? "Saving…" : "Change password"}
        </button>
      </form>
    </section>
  );
}
