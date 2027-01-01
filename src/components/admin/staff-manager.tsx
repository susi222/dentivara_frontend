"use client";

import { PageSpinner } from "@/components/ui/page-spinner";
import {
  LockKeyhole,
  Mail,
  ShieldCheck,
  Trash2,
  UserPlus,
  UserRound,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Notice } from "@/components/auth/notice";
import { ROLE_LABELS, type AssignableRole, type Role } from "@/lib/admin/types";
import { api } from "@/lib/profile/api";
import { AccountActions } from "./account-actions";
import { Avatar, SuspendedPill } from "./admin-user-list";
import { displayName, formatDate } from "./format";
import { RoleSelect } from "./role-select";

type StaffMember = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
  createdAt: string;
  suspendedAt: string | null;
  signInLockedAt?: string | null;
};

type Errors = Partial<
  Record<"firstName" | "lastName" | "email" | "password", string[]>
>;

/** Super admins: the admin accounts, a form to add one, and Remove. */
export function StaffManager({ viewerId }: { viewerId: string }) {
  const [staff, setStaff] = useState<StaffMember[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [added, setAdded] = useState<string | null>(null);
  // Who just got a non-admin role (they leave this list, so the note is shown here).
  const [demoted, setDemoted] = useState<{
    name: string;
    role: AssignableRole;
  } | null>(null);

  async function load() {
    try {
      setStaff((await api<{ staff: StaffMember[] }>("/api/admin/staff")).staff);
      setFailed(false);
    } catch (error) {
      console.error(error);
      setFailed(true);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    api<{ staff: StaffMember[] }>("/api/admin/staff", {
      signal: controller.signal,
    })
      .then((data) => setStaff(data.staff))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error(error);
        setFailed(true);
      });
    return () => controller.abort();
  }, []);

  async function remove(member: StaffMember) {
    if (
      !window.confirm(
        `Remove ${displayName(member) || member.email} as an admin? Their whole account will be deleted, with any profile and applications. To keep their account, change their role instead.`,
      )
    )
      return;
    try {
      await api(`/api/admin/staff/${member.id}`, { method: "DELETE" });
      setAdded(null);
      await load();
    } catch (error) {
      console.error(error);
      setFailed(true);
    }
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
      <section
        aria-labelledby="staff-heading"
        className="border-ink-100 rounded-3xl border bg-white p-5 shadow-[0_16px_40px_-24px_rgb(11_53_80/0.5)] sm:p-6"
      >
        <h2
          id="staff-heading"
          className="font-display text-ink-950 text-2xl font-semibold tracking-tight"
        >
          Admin accounts
        </h2>
        <p className="text-ink-600 mt-1 text-sm">
          Admins can see every applicant&apos;s profile. Only super admins can
          add or remove admins, or change anyone&apos;s role. To make someone
          who already has an account an admin, find them under Users and pick
          Admin in the Role dropdown.
        </p>
        {failed && (
          <div className="mt-4">
            <Notice tone="error">
              Something went wrong. Please try again.
            </Notice>
          </div>
        )}
        {added && (
          <div className="mt-4">
            <Notice tone="success">
              {added} can now sign in on the admin login with the password you
              set.
            </Notice>
          </div>
        )}
        {demoted && (
          <div className="mt-4">
            <Notice tone="success">
              {demoted.name} is now a {ROLE_LABELS[demoted.role].toLowerCase()}{" "}
              and is listed under Users. They&apos;ve been signed out; their
              account and data are kept.
            </Notice>
          </div>
        )}
        {!staff ? (
          <PageSpinner className="mt-4 min-h-40" />
        ) : (
          <ul className="divide-ink-100 mt-4 divide-y">
            {staff.map((member) => {
              const name = displayName(member);
              const canRemove =
                member.role === "admin" && member.id !== viewerId;
              return (
                <li
                  key={member.id}
                  className="flex flex-wrap items-start gap-3 py-3.5"
                >
                  <Avatar name={name} />
                  <div className="min-w-0 flex-1">
                    <p className="text-ink-950 flex flex-wrap items-center gap-2 font-semibold">
                      {name || member.email}
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          member.role === "super_admin"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-sky-50 text-sky-700"
                        }`}
                      >
                        <ShieldCheck aria-hidden="true" className="size-3" />
                        {ROLE_LABELS[member.role]}
                      </span>
                      {member.suspendedAt && <SuspendedPill />}
                      {member.id === viewerId && (
                        <span className="text-ink-600 text-xs font-normal">
                          (you)
                        </span>
                      )}
                    </p>
                    <p className="text-ink-600 truncate text-sm">
                      {member.email} · added {formatDate(member.createdAt)}
                    </p>
                    {canRemove && (
                      <div className="mt-2 space-y-2">
                        <RoleSelect
                          compact
                          role="admin"
                          account={{ id: member.id, name, email: member.email }}
                          onChanged={(role) => {
                            setAdded(null);
                            setDemoted({ name: name || member.email, role });
                            // They leave this list: they are not an admin any more.
                            setStaff((list) =>
                              (list ?? []).filter((m) => m.id !== member.id),
                            );
                          }}
                        />
                        <AccountActions
                          compact
                          allowDelete={false}
                          account={{
                            id: member.id,
                            name,
                            email: member.email,
                            suspended: Boolean(member.suspendedAt),
                            locked: Boolean(member.signInLockedAt),
                          }}
                          onUnlocked={() =>
                            setStaff((list) =>
                              (list ?? []).map((m) =>
                                m.id === member.id
                                  ? { ...m, signInLockedAt: null }
                                  : m,
                              ),
                            )
                          }
                          onChange={(suspended) =>
                            setStaff((list) =>
                              (list ?? []).map((m) =>
                                m.id === member.id
                                  ? {
                                      ...m,
                                      suspendedAt: suspended
                                        ? new Date().toISOString()
                                        : null,
                                    }
                                  : m,
                              ),
                            )
                          }
                        />
                      </div>
                    )}
                  </div>
                  {canRemove && (
                    <button
                      type="button"
                      onClick={() => void remove(member)}
                      aria-label={`Remove ${name || member.email}`}
                      className="text-ink-700 hover:text-coral-700 hover:bg-coral-100 inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold"
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                      Remove
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <AddAdminForm
        onAdded={(name) => {
          setAdded(name);
          void load();
        }}
      />
    </div>
  );
}

function AddAdminForm({ onAdded }: { onAdded: (name: string) => void }) {
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = Object.fromEntries(new FormData(form)) as Record<
      string,
      string
    >;
    setSaving(true);
    setErrors({});
    setMessage(null);
    try {
      const res = await fetch("/api/admin/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        form.reset();
        onAdded(`${body.firstName} ${body.lastName}`.trim());
        return;
      }
      const data: { errors?: Errors; error?: string } = await res
        .json()
        .catch(() => ({}));
      if (data.errors) setErrors(data.errors);
      else setMessage(data.error ?? "Something went wrong. Please try again.");
    } catch {
      setMessage("We couldn't reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section
      aria-labelledby="add-admin-heading"
      className="border-ink-100 rounded-3xl border bg-white bg-[radial-gradient(ellipse_at_top_right,#e6f4fd,transparent_55%)] p-5 shadow-[0_16px_40px_-24px_rgb(11_53_80/0.5)] sm:p-6"
    >
      <h2
        id="add-admin-heading"
        className="font-display text-ink-950 flex items-center gap-2 text-2xl font-semibold tracking-tight"
      >
        <UserPlus aria-hidden="true" className="text-aqua-700 size-6" />
        Add admin
      </h2>
      <p className="text-ink-600 mt-1 text-sm">
        Creates a separate admin account. Share the password with them; they can
        change it in My account.
      </p>
      {message && (
        <div className="mt-4">
          <Notice tone="error">{message}</Notice>
        </div>
      )}
      <form onSubmit={submit} noValidate className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <Input
            name="firstName"
            label="First name"
            icon={UserRound}
            errors={errors.firstName}
            autoComplete="off"
          />
          <Input
            name="lastName"
            label="Last name"
            icon={UserRound}
            errors={errors.lastName}
            autoComplete="off"
          />
        </div>
        <Input
          name="email"
          label="Email"
          type="email"
          icon={Mail}
          errors={errors.email}
          autoComplete="off"
        />
        <Input
          name="password"
          label="Password"
          type="password"
          icon={LockKeyhole}
          errors={errors.password}
          hint="At least 8 characters, with a letter and a number."
          autoComplete="new-password"
        />
        <button
          type="submit"
          disabled={saving}
          className="bg-aqua-700 hover:bg-ink-900 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold text-white disabled:opacity-60"
        >
          <UserPlus aria-hidden="true" className="size-4" />
          {saving ? "Adding…" : "Add admin"}
        </button>
      </form>
    </section>
  );
}

export function Input({
  name,
  label,
  type = "text",
  icon: Icon,
  errors,
  hint,
  autoComplete,
}: {
  name: string;
  label: string;
  type?: string;
  icon: typeof Mail;
  errors?: string[];
  hint?: string;
  autoComplete?: string;
}) {
  const id = `field-${name}`;
  const described = errors?.length
    ? `${id}-error`
    : hint
      ? `${id}-hint`
      : undefined;
  return (
    <div>
      <label
        htmlFor={id}
        className="text-ink-900 mb-1.5 block text-sm font-semibold"
      >
        {label}
      </label>
      <span className="relative block">
        <Icon
          aria-hidden="true"
          className="text-ink-600 pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2"
        />
        <input
          id={id}
          name={name}
          type={type}
          autoComplete={autoComplete}
          aria-invalid={errors?.length ? true : undefined}
          aria-describedby={described}
          className={`text-ink-900 focus:border-aqua-600 focus:ring-aqua-100 min-h-11 w-full rounded-xl border bg-white pr-3 pl-10 text-[15px] focus:ring-4 focus:outline-none ${
            errors?.length ? "border-coral-500" : "border-ink-200"
          }`}
        />
      </span>
      {errors?.length ? (
        <p id={`${id}-error`} className="text-coral-700 mt-1.5 text-sm">
          {errors[0]}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-ink-600 mt-1.5 text-xs">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
