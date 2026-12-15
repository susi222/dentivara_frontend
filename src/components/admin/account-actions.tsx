"use client";

import {
  Ban,
  KeyRound,
  LockKeyhole,
  LockKeyholeOpen,
  RotateCcw,
  ShieldCheck,
  ShieldMinus,
  Trash2,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { Notice } from "@/components/auth/notice";

type Account = {
  id: string;
  name: string;
  email: string;
  suspended: boolean;
  /** Sign-in locked after too many failed attempts. */
  locked?: boolean;
};

type Message = { tone: "success" | "error"; text: string };

/**
 * Super admins: suspend or reactivate an account, unlock sign-in after too many failed
 * attempts, set a temporary password, and (optionally) delete it. Every action asks first and is recorded in the activity log.
 */
export function AccountActions({
  account,
  onChange,
  onDeleted,
  onUnlocked,
  allowDelete = true,
  compact = false,
  makeRole,
  onRoleChanged,
}: {
  account: Account;
  /** After a suspend or reactivate: the new state. */
  onChange: (suspended: boolean) => void;
  onDeleted?: () => void;
  /** After an unlock, or a new password (which also unlocks). */
  onUnlocked?: () => void;
  allowDelete?: boolean;
  /** Shows "Make admin" (for an applicant) or "Make regular user" (for an admin). */
  makeRole?: "admin" | "user";
  /** After the role changed. */
  onRoleChanged?: () => void;
  /** Smaller buttons, for a row in a list. */
  compact?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);
  const [resetting, setResetting] = useState(false);
  const who = account.name || account.email;

  async function call(path: string, method: "POST" | "DELETE", body?: object) {
    const res = await fetch(`/api/admin/accounts/${account.id}${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
      const data: { error?: string; errors?: Record<string, string[]> } =
        await res.json().catch(() => ({}));
      throw new Error(
        data.error ??
          Object.values(data.errors ?? {})[0]?.[0] ??
          "Something went wrong. Please try again.",
      );
    }
  }

  async function run(action: () => Promise<void>, success: string) {
    setBusy(true);
    setMessage(null);
    try {
      await action();
      setMessage({ tone: "success", text: success });
    } catch (error) {
      setMessage({ tone: "error", text: (error as Error).message });
    } finally {
      setBusy(false);
    }
  }

  function suspend() {
    if (
      !window.confirm(
        `Suspend ${who}? They will be signed out now and can't sign in until you reactivate the account. Their data is kept.`,
      )
    )
      return;
    void run(async () => {
      await call("/suspend", "POST");
      onChange(true);
    }, `${who} is suspended and has been signed out.`);
  }

  function reactivate() {
    void run(async () => {
      await call("/reactivate", "POST");
      onChange(false);
    }, `${who} can sign in again.`);
  }

  function unlock() {
    void run(async () => {
      await call("/unlock", "POST");
      onUnlocked?.();
    }, `${who} can sign in with their password again.`);
  }

  function remove() {
    if (
      !window.confirm(
        `Delete ${who}'s account permanently? Their profile, saved schools and applications are deleted too. This can't be undone.`,
      )
    )
      return;
    void run(async () => {
      await call("", "DELETE");
      onDeleted?.();
    }, `${who}'s account was deleted.`);
  }

  function changeRole(role: "admin" | "user") {
    const question =
      role === "admin"
        ? `Make ${who} an admin? They will be able to see every applicant's profile. They'll be signed out and will use the admin area from their next sign-in. Their own profile and applications are kept.`
        : `Make ${who} a regular user again? They lose access to the admin area and are signed out. Their account and data are kept.`;
    if (!window.confirm(question)) return;
    void run(
      async () => {
        await call("/role", "POST", { role });
        onRoleChanged?.();
      },
      role === "admin"
        ? `${who} is now an admin.`
        : `${who} is now a regular user.`,
    );
  }

  async function resetPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const password = String(new FormData(form).get("password") ?? "");
    await run(async () => {
      await call("/password", "POST", { password });
      form.reset();
      setResetting(false);
      onUnlocked?.();
    }, `New password set for ${who}. Share it with them; they've been signed out everywhere.`);
  }

  const button = `inline-flex items-center gap-1.5 rounded-full font-semibold disabled:opacity-50 ${
    compact ? "min-h-8 px-3 text-xs" : "min-h-10 px-4 text-sm"
  }`;

  return (
    <div className={compact ? "space-y-2" : "space-y-3"}>
      <div className="flex flex-wrap gap-2">
        {account.locked && (
          <button
            type="button"
            disabled={busy}
            onClick={unlock}
            className={`${button} bg-aqua-700 hover:bg-ink-900 text-white`}
          >
            <LockKeyholeOpen aria-hidden="true" className="size-4" />
            Unlock sign-in
          </button>
        )}
        {account.suspended ? (
          <button
            type="button"
            disabled={busy}
            onClick={reactivate}
            className={`${button} bg-aqua-700 hover:bg-ink-900 text-white`}
          >
            <RotateCcw aria-hidden="true" className="size-4" />
            Reactivate
          </button>
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={suspend}
            className={`${button} border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100`}
          >
            <Ban aria-hidden="true" className="size-4" />
            Suspend
          </button>
        )}
        <button
          type="button"
          disabled={busy}
          aria-expanded={resetting}
          onClick={() => setResetting((v) => !v)}
          className={`${button} border-ink-200 text-ink-900 hover:border-aqua-600 border bg-white`}
        >
          <KeyRound aria-hidden="true" className="size-4" />
          Reset password
        </button>
        {makeRole === "admin" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => changeRole("admin")}
            className={`${button} border-aqua-300 bg-aqua-50 text-aqua-700 hover:bg-aqua-100 border`}
          >
            <ShieldCheck aria-hidden="true" className="size-4" />
            Make admin
          </button>
        )}
        {makeRole === "user" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => changeRole("user")}
            className={`${button} border-ink-200 text-ink-900 hover:border-aqua-600 border bg-white`}
          >
            <ShieldMinus aria-hidden="true" className="size-4" />
            Make regular user
          </button>
        )}
        {allowDelete && (
          <button
            type="button"
            disabled={busy}
            onClick={remove}
            className={`${button} text-coral-700 hover:bg-coral-100 border-coral-500/40 border bg-white`}
          >
            <Trash2 aria-hidden="true" className="size-4" />
            Delete account
          </button>
        )}
      </div>

      {resetting && (
        <form
          onSubmit={(e) => void resetPassword(e)}
          noValidate
          className="flex flex-wrap items-end gap-2"
        >
          <label className="min-w-0 flex-1 basis-56">
            <span className="text-ink-900 mb-1 block text-sm font-semibold">
              Temporary password for {who}
            </span>
            <span className="relative block">
              <LockKeyhole
                aria-hidden="true"
                className="text-ink-600 pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2"
              />
              <input
                name="password"
                type="text"
                autoComplete="off"
                required
                className="border-ink-200 text-ink-900 focus:border-aqua-600 focus:ring-aqua-100 min-h-10 w-full rounded-xl border bg-white pr-3 pl-10 text-sm focus:ring-4 focus:outline-none"
              />
            </span>
            <span className="text-ink-600 mt-1 block text-xs">
              At least 8 characters, with a letter and a number. They can change
              it after signing in.
            </span>
          </label>
          <button
            type="submit"
            disabled={busy}
            className="bg-aqua-700 hover:bg-ink-900 inline-flex min-h-10 items-center rounded-full px-4 text-sm font-semibold text-white disabled:opacity-50"
          >
            Set password
          </button>
        </form>
      )}

      {message && <Notice tone={message.tone}>{message.text}</Notice>}
    </div>
  );
}
