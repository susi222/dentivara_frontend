"use client";

import { PageSpinner } from "@/components/ui/page-spinner";
import {
  ArrowLeft,
  Check,
  ClipboardList,
  FileText,
  GraduationCap,
  Languages,
  Mail,
  ScrollText,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Notice } from "@/components/auth/notice";
import { StatusPill } from "@/components/applications/application-list";
import { ReadinessRing } from "@/components/readiness/readiness-ring";
import type { AdminUserDetail, AssignableRole } from "@/lib/admin/types";
import {
  DOCUMENT_STATUS_LABELS,
  EVALUATION_STATUS_LABELS,
  EXAM_STATUS_LABELS,
  GENDER_LABELS,
  TIME_ZONE_LABELS,
} from "@/lib/profile/types";
import { AccountActions } from "./account-actions";
import { UserActivity } from "./activity-log";
import { Avatar, RolePill } from "./admin-user-list";
import { displayName, formatDate, timeAgo } from "./format";
import { PlanControls } from "./plan-controls";
import { RoleSelect } from "./role-select";
import { earnedShare, stepShare } from "@/lib/profile/step-share";

type State =
  | { status: "loading" }
  | { status: "notFound"; staffRole?: "admin" | "super_admin" }
  | { status: "error" }
  | { status: "ready"; detail: AdminUserDetail }
  | { status: "deleted" }
  | { status: "promoted"; name: string };

/**
 * One user's details for admins, laid out like the user's own Profile page with the same labels
 * and values, plus their readiness and the schools they are applying to.
 */
export function AdminUserDetailView({
  id,
  superAdmin = false,
}: {
  id: string;
  /** Super admins also get Suspend, Reset password and Delete. */
  superAdmin?: boolean;
}) {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/admin/users/${encodeURIComponent(id)}`, {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (res) => {
        if (res.status === 404) {
          // Super admins are told when the account is staff now (made admin since).
          const body = (await res.json().catch(() => ({}))) as {
            staffRole?: "admin" | "super_admin";
          };
          return setState({ status: "notFound", staffRole: body.staffRole });
        }
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        setState({ status: "ready", detail: await res.json() });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error(error);
        setState({ status: "error" });
      });
    return () => controller.abort();
  }, [id]);

  return (
    <div className="space-y-6">
      <Link
        href="/admin"
        className="text-aqua-700 hover:text-ink-900 inline-flex min-h-11 -my-2.5 items-center gap-1.5 text-sm font-semibold"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        All users
      </Link>
      {state.status === "loading" && <PageSpinner label="Loading user…" />}
      {state.status === "notFound" &&
        (state.staffRole ? (
          <Notice tone="success">
            This person is now{" "}
            {state.staffRole === "super_admin" ? "a super admin" : "an admin"},
            so they are listed under Admins, not Users.{" "}
            <Link href="/admin/staff" className="font-semibold underline">
              See admin accounts
            </Link>
          </Notice>
        ) : (
          <Notice tone="error">This user doesn&apos;t exist (anymore).</Notice>
        ))}
      {state.status === "error" && (
        <Notice tone="error">
          We couldn&apos;t load this user. Please try again.
        </Notice>
      )}
      {state.status === "deleted" && (
        <Notice tone="success">
          The account was deleted.{" "}
          <Link href="/admin" className="font-semibold underline">
            Back to all users
          </Link>
        </Notice>
      )}
      {state.status === "promoted" && (
        <Notice tone="success">
          {state.name} is now an admin. They&apos;ve been signed out and will
          see the admin area when they next sign in.{" "}
          <Link href="/admin/staff" className="font-semibold underline">
            See admin accounts
          </Link>
        </Notice>
      )}
      {state.status === "ready" && (
        <Detail
          detail={state.detail}
          superAdmin={superAdmin}
          onSuspendedChange={(suspended) =>
            setState({
              status: "ready",
              detail: {
                ...state.detail,
                user: {
                  ...state.detail.user,
                  suspendedAt: suspended ? new Date().toISOString() : null,
                },
              },
            })
          }
          onUnlocked={() =>
            setState({
              status: "ready",
              detail: {
                ...state.detail,
                user: { ...state.detail.user, signInLockedAt: null },
              },
            })
          }
          onDeleted={() => setState({ status: "deleted" })}
          onRoleChanged={(role, name) =>
            role === "admin"
              ? // Admins are listed on the Admins page, not here.
                setState({ status: "promoted", name })
              : setState({
                  status: "ready",
                  detail: {
                    ...state.detail,
                    user: { ...state.detail.user, role },
                  },
                })
          }
        />
      )}
    </div>
  );
}

function Detail({
  detail,
  superAdmin,
  onSuspendedChange,
  onUnlocked,
  onDeleted,
  onRoleChanged,
}: {
  detail: AdminUserDetail;
  superAdmin: boolean;
  onSuspendedChange: (suspended: boolean) => void;
  onUnlocked: () => void;
  onDeleted: () => void;
  onRoleChanged: (role: AssignableRole, name: string) => void;
}) {
  const { user, applications } = detail;
  const p = user.profile;
  const name = displayName(p);

  return (
    <>
      {/* Header: who this is */}
      {/* On phones the avatar and ring share the first row and the details get the full width. */}
      <header className="border-ink-100 flex flex-wrap items-center justify-between gap-5 rounded-3xl border bg-white bg-[radial-gradient(ellipse_at_right,#dff1fc,transparent_55%)] p-5 shadow-[0_16px_40px_-24px_rgb(11_53_80/0.5)] sm:p-6">
        <Avatar name={name} large />
        <div className="order-last min-w-0 basis-full sm:order-none sm:flex-1 sm:basis-0">
          <h1 className="font-display text-ink-950 flex flex-wrap items-center gap-3 text-2xl font-semibold tracking-tight sm:text-3xl">
            {name || "No name yet"}
            <RolePill role={user.role} />
          </h1>
          <p className="text-ink-600 mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <Mail aria-hidden="true" className="size-4 shrink-0" />
              <span className="wrap-anywhere">{p.email}</span>
            </span>
            <span>Joined {formatDate(user.createdAt)}</span>
            <span>Last signed in: {timeAgo(user.lastLoginAt)}</span>
            <span>Profile updated {formatDate(user.updatedAt)}</span>
            {user.role === "user" && (
              <span>
                {user.termsAcceptedAt
                  ? `Agreed to terms (version ${user.termsVersion ?? "not recorded"}) on ${formatDate(user.termsAcceptedAt)}`
                  : "Has not agreed to the terms yet"}
                {user.termsAcceptedAt && !user.termsUpToDate
                  ? ", not the current version"
                  : ""}
              </span>
            )}
          </p>
        </div>
        <ReadinessRing percent={user.readiness.percent} size={84} />
      </header>

      {user.suspendedAt && (
        <Notice tone="error">
          This account is suspended (since {formatDate(user.suspendedAt)}): they
          can&apos;t sign in.
        </Notice>
      )}

      {user.signInLockedAt && (
        <Notice tone="error">
          Sign-in is locked (since {formatDate(user.signInLockedAt)}) after too
          many failed attempts. They can unlock it by resetting their password
          with &ldquo;Forgot password?&rdquo;
          {superAdmin ? ", or you can unlock it below." : "."}
        </Notice>
      )}

      {user.deleteOn && (
        <Notice tone="error">
          {name || "This applicant"} deleted their account. It is closed and
          will be deleted for good on {formatDate(user.deleteOn)}, unless they
          log in again before then.
        </Notice>
      )}

      {superAdmin && (
        <section
          aria-label="Account"
          className="border-ink-100 rounded-2xl border bg-white px-5 py-4"
        >
          <h2 className="text-ink-950 mb-3 font-semibold">Account</h2>
          <div className="mb-4">
            <RoleSelect
              // A new key resets the dropdown if the page shows another person.
              key={user.id}
              role={user.role as AssignableRole}
              account={{ id: user.id, name, email: p.email }}
              onChanged={(role) => onRoleChanged(role, name || p.email)}
            />
          </div>
          <AccountActions
            account={{
              id: user.id,
              name,
              email: p.email,
              suspended: Boolean(user.suspendedAt),
              locked: Boolean(user.signInLockedAt),
            }}
            onChange={onSuspendedChange}
            onUnlocked={onUnlocked}
            onDeleted={onDeleted}
          />
        </section>
      )}

      {user.role === "user" && detail.plan && (
        <PlanControls
          key={user.id}
          userId={user.id}
          name={name || p.email}
          plan={detail.plan}
          superAdmin={superAdmin && !user.deleteOn}
        />
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card icon={UserRound} title="Personal details">
          <Field label="First name" value={p.firstName} />
          <Field label="Last name" value={p.lastName} />
          <Field label="Email" value={p.email} />
          <Field label="Phone" value={p.phone} />
          <Field label="State of residence" value={p.state} />
          <Field
            label="Time zone"
            value={p.timeZone ? TIME_ZONE_LABELS[p.timeZone] : null}
          />
          <Field
            label="Gender"
            value={p.gender ? GENDER_LABELS[p.gender] : null}
          />
          <YesNo label="Has a DENTPIN" value={p.dentpinObtained} />
          <YesNo
            label="Created a CAAPID account"
            value={p.caapidAccountCreated}
          />
        </Card>

        <Card icon={GraduationCap} title="Board exams">
          <Field label="iNBDE" value={EXAM_STATUS_LABELS[p.inbdeStatus]} />
          <YesNo label="I passed the NBDE Part I and II" value={p.nbdePassed} />
          <YesNo label="I passed the DAT" value={p.datPassed} />
          <YesNo
            label="Entered and checked in my CAAPID application"
            value={p.caapidBoard}
          />
        </Card>

        <Card icon={Languages} title="TOEFL">
          <Field
            label="TOEFL status"
            value={EXAM_STATUS_LABELS[p.toeflStatus]}
          />
          <Field label="iBT total" value={p.toeflIbtScore} />
          <Field label="Band score (new scale)" value={p.toeflBandScore} />
          <YesNo
            label="Entered and checked in my CAAPID application"
            value={p.caapidToefl}
          />
        </Card>

        <Card icon={ScrollText} title="Credential evaluation">
          <Field
            label="ECE status"
            value={EVALUATION_STATUS_LABELS[p.eceStatus]}
          />
          <Field label="ECE U.S. GPA" value={p.eceGpa} />
          <Field
            label="WES status"
            value={EVALUATION_STATUS_LABELS[p.wesStatus]}
          />
          <Field label="WES U.S. GPA" value={p.wesGpa} />
          <YesNo
            label="Entered and checked in my CAAPID application"
            value={p.caapidCredential}
          />
        </Card>

        <Card icon={FileText} title="Documents">
          <Field
            label="Resume / CV"
            value={DOCUMENT_STATUS_LABELS[p.resumeStatus]}
          />
          <Field
            label="Statement of purpose"
            value={DOCUMENT_STATUS_LABELS[p.sopStatus]}
          />
          <Field label="Letters received" value={p.lettersCount} />
          <YesNo
            label="Entered and checked in my CAAPID application"
            value={p.caapidDocuments}
          />
        </Card>

        <Card
          icon={ClipboardList}
          title="My Requirements readiness"
          fields={false}
        >
          <ul className="space-y-2.5">
            {user.readiness.steps.map((step) => (
              <li
                key={step.key}
                className="flex items-start justify-between gap-3 text-sm"
              >
                <span className="min-w-0">
                  <span className="text-ink-950 font-semibold">
                    {step.label}
                  </span>
                  {step.note && (
                    <span className="text-ink-600 block text-[13px]">
                      {step.note}
                    </span>
                  )}
                </span>
                <span className="text-aqua-700 shrink-0 font-semibold tabular-nums">
                  {earnedShare(step, user.readiness.steps)} of{" "}
                  {stepShare(step, user.readiness.steps)}%
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <section className="border-ink-100 rounded-3xl border bg-white p-5 shadow-[0_16px_40px_-24px_rgb(11_53_80/0.5)] sm:p-6">
        <h2 className="font-display text-ink-950 text-xl font-semibold tracking-tight">
          Applications ({applications.length})
          <span className="text-ink-600 ml-2 font-sans text-sm font-normal">
            {user.savedCount} saved{" "}
            {user.savedCount === 1 ? "school" : "schools"}
          </span>
        </h2>
        {applications.length === 0 ? (
          <p className="text-ink-600 mt-3 text-sm">
            Not applying to any school yet.
          </p>
        ) : (
          <ul className="divide-ink-100 mt-3 divide-y">
            {applications.map((item) => (
              <li
                key={item.school.slug}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <span className="min-w-0">
                  <Link
                    href={`/schools/${item.school.slug}`}
                    className="text-ink-950 hover:text-aqua-700 font-semibold"
                  >
                    {item.school.name}
                  </Link>
                  <span className="text-ink-600 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    {item.school.city}, {item.school.state}
                    <StatusPill steps={item.application} />
                  </span>
                </span>
                <span className="text-aqua-700 text-sm font-semibold tabular-nums">
                  {item.readiness.percent}% ready
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <UserActivity userId={user.id} />
    </>
  );
}

function Card({
  icon: Icon,
  title,
  children,
  fields = true,
}: {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
  /** Children are Field and YesNo rows (a list of terms); false for anything else. */
  fields?: boolean;
}) {
  return (
    <section className="border-ink-100 rounded-3xl border bg-white p-5 shadow-[0_14px_34px_-22px_rgb(11_53_80/0.45)] sm:p-6">
      <h2 className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#e3f3fd] to-[#c4e6fa]">
          <Icon aria-hidden="true" className="text-aqua-700 size-5" />
        </span>
        <span className="font-display text-ink-950 text-xl font-semibold tracking-tight">
          {title}
        </span>
      </h2>
      {fields ? (
        <dl className="mt-4 space-y-3">{children}</dl>
      ) : (
        <div className="mt-4">{children}</div>
      )}
    </section>
  );
}

function Field({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  const empty = value === null || value === undefined || value === "";
  return (
    <div className="border-ink-100 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 border-b pb-2.5 text-sm last:border-0 last:pb-0">
      <dt className="text-ink-600">{label}</dt>
      <dd
        className={empty ? "text-ink-600 italic" : "text-ink-950 font-semibold"}
      >
        {empty ? "Not entered" : value}
      </dd>
    </div>
  );
}

function YesNo({ label, value }: { label: string; value: boolean }) {
  return (
    <div className="border-ink-100 flex items-center justify-between gap-4 border-b pb-2.5 text-sm last:border-0 last:pb-0">
      <dt className="text-ink-600">{label}</dt>
      <dd
        className={`inline-flex items-center gap-1 font-semibold ${
          value ? "text-aqua-700" : "text-ink-600"
        }`}
      >
        {value ? (
          <Check aria-hidden="true" className="size-4" strokeWidth={3} />
        ) : (
          <X aria-hidden="true" className="size-4" />
        )}
        {value ? "Yes" : "No"}
      </dd>
    </div>
  );
}
