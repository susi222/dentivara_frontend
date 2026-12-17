"use client";

import { ChevronDown, UserCog } from "lucide-react";
import { useId, useState } from "react";
import { Notice } from "@/components/auth/notice";
import {
  ASSIGNABLE_ROLES,
  ROLE_ACCESS,
  ROLE_LABELS,
  type AssignableRole,
} from "@/lib/admin/types";

type Message = { tone: "success" | "error"; text: string };

/**
 * Super admins: the role dropdown (User, Admin, Doctor instructor, General instructor). Picking
 * a new role asks first, then saves it. The person is signed out, so the new role, and its
 * pages, apply from their next sign-in. Their data is kept.
 */
export function RoleSelect({
  account,
  role,
  onChanged,
  compact = false,
}: {
  account: { id: string; name: string; email: string };
  role: AssignableRole;
  /** After the change was saved. */
  onChanged?: (role: AssignableRole) => void;
  /** Smaller, without the label, for a row in a list. */
  compact?: boolean;
}) {
  const id = useId();
  const [current, setCurrent] = useState<AssignableRole>(role);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);
  const who = account.name || account.email;

  async function change(next: AssignableRole) {
    if (next === current) return;
    const question = `Change ${who}'s role from ${ROLE_LABELS[current]} to ${ROLE_LABELS[next]}?\n\n${ROLE_ACCESS[next]} They will be signed out, and their account and data are kept.`;
    // Cancelled: the dropdown still shows the current role, as it is controlled by it.
    if (!window.confirm(question)) return;
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(
        `/api/admin/accounts/${encodeURIComponent(account.id)}/role`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role: next }),
        },
      );
      if (!res.ok) {
        const data: { error?: string; errors?: Record<string, string[]> } =
          await res.json().catch(() => ({}));
        throw new Error(
          data.error ??
            Object.values(data.errors ?? {})[0]?.[0] ??
            "Something went wrong. Please try again.",
        );
      }
      setCurrent(next);
      setMessage({
        tone: "success",
        // A list row has little room: a short note there.
        text: compact
          ? "Role saved."
          : `${who} is now ${next === "admin" ? "an" : "a"} ${ROLE_LABELS[next].toLowerCase()}. They've been signed out; the new role applies when they next sign in.`,
      });
      onChanged?.(next);
    } catch (error) {
      setMessage({ tone: "error", text: (error as Error).message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={compact ? "space-y-1.5" : "space-y-2"}>
      <label
        htmlFor={id}
        className={
          compact
            ? "sr-only"
            : "text-ink-900 flex items-center gap-1.5 text-sm font-semibold"
        }
      >
        {!compact && <UserCog aria-hidden="true" className="size-4" />}
        Role{compact ? ` of ${who}` : ""}
      </label>
      <span className="relative inline-block">
        <select
          id={id}
          value={current}
          disabled={busy}
          onChange={(e) => void change(e.target.value as AssignableRole)}
          className={`border-ink-200 text-ink-900 hover:border-aqua-600 focus:border-aqua-600 focus:ring-aqua-100 appearance-none rounded-xl border bg-white pr-9 pl-3 font-semibold focus:ring-4 focus:outline-none disabled:opacity-60 ${
            compact ? "min-h-11 text-xs lg:min-h-9" : "min-h-11 text-sm"
          }`}
        >
          {ASSIGNABLE_ROLES.map((value) => (
            <option key={value} value={value}>
              {ROLE_LABELS[value]}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="text-ink-600 pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
        />
      </span>
      {message && (
        <div className={compact ? "max-w-56 text-xs" : undefined}>
          <Notice tone={message.tone}>{message.text}</Notice>
        </div>
      )}
    </div>
  );
}
