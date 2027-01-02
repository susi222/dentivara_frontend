"use client";

import { PageSpinner } from "@/components/ui/page-spinner";
import {
  Ban,
  Gem,
  Bookmark,
  BookmarkX,
  ClipboardCheck,
  ClipboardList,
  ClipboardX,
  Download,
  MailQuestion,
  MessagesSquare,
  UserPen,
  Eye,
  FileCheck2,
  KeyRound,
  Lock,
  LockKeyholeOpen,
  LogIn,
  LogOut,
  RefreshCw,
  RotateCcw,
  Trash2,
  ShieldAlert,
  UserCheck,
  UserCog,
  UserMinus,
  UserPlus,
  type LucideIcon,
  MailCheck,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Notice } from "@/components/auth/notice";
import { Pagination } from "@/components/schools/pagination";
import { api } from "@/lib/profile/api";
import { legal } from "@/content/legal";

type Action =
  | "admin_login"
  | "admin_login_failed"
  | "admin_login_locked"
  | "user_viewed"
  | "admin_added"
  | "admin_removed"
  | "admin_promoted"
  | "admin_demoted"
  | "role_changed"
  | "plan_granted"
  | "plan_ended"
  | "plan_changed"
  | "payment_succeeded"
  | "payment_failed"
  | "plan_cancelled"
  | "refund_failed"
  | "payment_disputed"
  | "dispute_closed"
  | "email_preference_changed"
  | "renewal_reminder_sent"
  | "plan_ending_email_sent"
  | "password_changed"
  | "account_suspended"
  | "account_reactivated"
  | "account_locked"
  | "account_unlocked"
  | "account_deleted"
  | "password_reset"
  | "users_exported"
  | "activity_exported"
  | "user_registered"
  | "email_verified"
  | "user_login"
  | "user_login_failed"
  | "logout"
  | "account_closed"
  | "account_restored"
  | "account_erased"
  | "data_exported"
  | "terms_accepted"
  | "profile_updated"
  | "school_saved"
  | "school_unsaved"
  | "application_added"
  | "application_updated"
  | "application_removed"
  | "interview_prep_updated"
  | "password_reset_requested"
  | "verification_code_resent";

type Entry = {
  id: string;
  action: Action;
  actorName: string | null;
  actorEmail: string | null;
  actorRole: string | null;
  targetName: string | null;
  targetEmail: string | null;
  /** What exactly: the school, the profile fields changed, the checklist item. */
  detail: string | null;
  ip: string | null;
  createdAt: string;
};

type Person = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
};

type ActivityPage = {
  entries: Entry[];
  total: number;
  page: number;
  pageSize: number;
};

/** The filter chips: each shows some of the actions. */
const FILTERS: { label: string; actions: Action[] }[] = [
  { label: "All", actions: [] },
  {
    label: "Sign-ups",
    actions: ["user_registered", "email_verified", "verification_code_resent"],
  },
  {
    label: "Applications",
    actions: [
      "application_added",
      "application_updated",
      "application_removed",
    ],
  },
  { label: "Saved schools", actions: ["school_saved", "school_unsaved"] },
  {
    label: "Profile and prep",
    actions: ["profile_updated", "interview_prep_updated"],
  },
  { label: "Sign-ins", actions: ["admin_login", "user_login"] },
  { label: "Sign-outs", actions: ["logout"] },
  {
    label: "Failed sign-ins",
    actions: [
      "admin_login_failed",
      "admin_login_locked",
      "user_login_failed",
      "account_locked",
    ],
  },
  { label: "Profile views", actions: ["user_viewed"] },
  {
    label: "Admin and role changes",
    actions: [
      "admin_added",
      "admin_removed",
      "admin_promoted",
      "admin_demoted",
      "role_changed",
    ],
  },
  {
    label: "Account changes",
    actions: [
      "account_suspended",
      "account_reactivated",
      "account_locked",
      "account_unlocked",
      "account_deleted",
      "account_closed",
      "account_restored",
      "account_erased",
      "password_reset",
      "terms_accepted",
      "plan_granted",
      "plan_ended",
      "plan_changed",
    ],
  },
  {
    label: "Payments",
    actions: [
      "payment_succeeded",
      "payment_failed",
      "plan_cancelled",
      "refund_failed",
      "payment_disputed",
      "dispute_closed",
      "renewal_reminder_sent",
      "plan_ending_email_sent",
    ],
  },
  {
    label: "Downloads",
    actions: ["users_exported", "activity_exported", "data_exported"],
  },
  {
    label: "Passwords",
    actions: ["password_changed", "password_reset_requested", "password_reset"],
  },
];

const STYLE: Record<Action, { icon: LucideIcon; tone: string }> = {
  admin_login: { icon: LogIn, tone: "bg-emerald-50 text-emerald-700" },
  admin_login_locked: { icon: Lock, tone: "bg-coral-100 text-coral-700" },
  admin_login_failed: {
    icon: ShieldAlert,
    tone: "bg-coral-100 text-coral-700",
  },
  user_viewed: { icon: Eye, tone: "bg-sky-50 text-sky-700" },
  admin_added: { icon: UserPlus, tone: "bg-aqua-50 text-aqua-700" },
  admin_removed: { icon: UserMinus, tone: "bg-amber-50 text-amber-700" },
  admin_promoted: { icon: UserPlus, tone: "bg-aqua-50 text-aqua-700" },
  admin_demoted: { icon: UserMinus, tone: "bg-amber-50 text-amber-700" },
  role_changed: { icon: UserCog, tone: "bg-violet-50 text-violet-700" },
  plan_granted: { icon: Gem, tone: "bg-emerald-50 text-emerald-700" },
  plan_ended: { icon: Gem, tone: "bg-amber-50 text-amber-700" },
  plan_changed: { icon: Gem, tone: "bg-sky-50 text-sky-700" },
  payment_succeeded: { icon: Gem, tone: "bg-emerald-50 text-emerald-700" },
  payment_failed: { icon: Ban, tone: "bg-red-50 text-red-700" },
  plan_cancelled: { icon: Gem, tone: "bg-amber-50 text-amber-700" },
  refund_failed: { icon: Ban, tone: "bg-red-50 text-red-700" },
  payment_disputed: { icon: ShieldAlert, tone: "bg-red-50 text-red-700" },
  dispute_closed: { icon: Gem, tone: "bg-sky-50 text-sky-700" },
  email_preference_changed: { icon: UserCog, tone: "bg-sky-50 text-sky-700" },
  renewal_reminder_sent: { icon: MailCheck, tone: "bg-sky-50 text-sky-700" },
  plan_ending_email_sent: {
    icon: MailCheck,
    tone: "bg-amber-50 text-amber-700",
  },
  account_suspended: { icon: Ban, tone: "bg-amber-50 text-amber-700" },
  account_reactivated: {
    icon: RotateCcw,
    tone: "bg-emerald-50 text-emerald-700",
  },
  account_locked: { icon: Lock, tone: "bg-coral-100 text-coral-700" },
  account_unlocked: {
    icon: LockKeyholeOpen,
    tone: "bg-emerald-50 text-emerald-700",
  },
  account_deleted: { icon: Trash2, tone: "bg-coral-100 text-coral-700" },
  password_reset: { icon: KeyRound, tone: "bg-violet-50 text-violet-700" },
  users_exported: { icon: Download, tone: "bg-sky-50 text-sky-700" },
  activity_exported: { icon: Download, tone: "bg-sky-50 text-sky-700" },
  password_changed: { icon: KeyRound, tone: "bg-violet-50 text-violet-700" },
  user_registered: { icon: UserCheck, tone: "bg-aqua-50 text-aqua-700" },
  email_verified: { icon: MailCheck, tone: "bg-emerald-50 text-emerald-700" },
  user_login: { icon: LogIn, tone: "bg-emerald-50 text-emerald-700" },
  user_login_failed: {
    icon: ShieldAlert,
    tone: "bg-coral-100 text-coral-700",
  },
  logout: { icon: LogOut, tone: "bg-ink-100 text-ink-700" },
  account_closed: { icon: Trash2, tone: "bg-coral-100 text-coral-700" },
  account_restored: {
    icon: RotateCcw,
    tone: "bg-emerald-50 text-emerald-700",
  },
  account_erased: { icon: Trash2, tone: "bg-coral-100 text-coral-700" },
  data_exported: { icon: Download, tone: "bg-sky-50 text-sky-700" },
  terms_accepted: { icon: FileCheck2, tone: "bg-emerald-50 text-emerald-700" },
  profile_updated: { icon: UserPen, tone: "bg-aqua-50 text-aqua-700" },
  school_saved: { icon: Bookmark, tone: "bg-amber-50 text-amber-700" },
  school_unsaved: { icon: BookmarkX, tone: "bg-ink-100 text-ink-700" },
  application_added: {
    icon: ClipboardList,
    tone: "bg-aqua-50 text-aqua-700",
  },
  application_updated: {
    icon: ClipboardCheck,
    tone: "bg-emerald-50 text-emerald-700",
  },
  application_removed: { icon: ClipboardX, tone: "bg-ink-100 text-ink-700" },
  interview_prep_updated: {
    icon: MessagesSquare,
    tone: "bg-violet-50 text-violet-700",
  },
  password_reset_requested: {
    icon: MailQuestion,
    tone: "bg-violet-50 text-violet-700",
  },
  verification_code_resent: {
    icon: MailCheck,
    tone: "bg-sky-50 text-sky-700",
  },
};

const WHO = [
  { value: "", label: "Everyone" },
  { value: "staff", label: "Staff" },
  { value: "applicants", label: "Applicants" },
] as const;

function who(entry: Entry) {
  return entry.actorName || entry.actorEmail || "Someone";
}

function whom(entry: Entry) {
  return entry.targetName || entry.targetEmail || "a user";
}

/** One sentence per entry: "Susmita Bhumireddy viewed Priya Sharma's profile". */
function describe(entry: Entry): ReactNode {
  const actor = <strong className="text-ink-950">{who(entry)}</strong>;
  const target = <strong className="text-ink-950">{whom(entry)}</strong>;
  switch (entry.action) {
    case "admin_login":
      return <>{actor} signed in to admin</>;
    case "admin_login_locked":
      return (
        <>
          Sign-in blocked for{" "}
          <strong className="text-ink-950">
            {entry.targetEmail || "an unknown email"}
          </strong>{" "}
          (locked after too many failed attempts)
        </>
      );
    case "admin_login_failed":
      return (
        <>
          Failed admin sign-in for{" "}
          <strong className="text-ink-950">
            {entry.targetEmail || "an unknown email"}
          </strong>{" "}
          (wrong email or password)
        </>
      );
    case "user_viewed":
      return (
        <>
          {actor} viewed {target}&apos;s profile
        </>
      );
    case "admin_added":
      return (
        <>
          {actor} added {target} as an admin
        </>
      );
    case "admin_removed":
      return (
        <>
          {actor} removed admin {target}
        </>
      );
    case "admin_promoted":
      return (
        <>
          {actor} made {target} an admin
        </>
      );
    case "plan_granted":
      // The detail chip names the plan or service.
      return (
        <>
          {actor} gave {target} a plan or service
        </>
      );
    case "plan_ended":
      return (
        <>
          {actor} ended {target}&apos;s plan
        </>
      );
    case "plan_changed":
      // The detail chip says which plan and its new end date.
      return (
        <>
          {actor} changed {target}&apos;s plan end date
        </>
      );
    case "payment_succeeded":
      // The detail chip says what was bought and the amount.
      return <>{actor} paid online</>;
    case "payment_failed":
      // The detail chip gives the card's reason (declined, not enough money…).
      return <>{actor}&apos;s card payment failed</>;
    case "plan_cancelled":
      // The detail chip says which plan and the refund.
      return <>{actor} cancelled a plan</>;
    case "refund_failed":
      // Stripe refused the refund: a super admin follows up in Stripe.
      return (
        <>
          A refund for {target} failed (cancelled by {actor})
        </>
      );
    case "payment_disputed":
      // The buyer's bank took the payment back (a chargeback): the plan is paused. The detail
      // chip gives the amount and the bank's reason. Answer it in Stripe before its deadline.
      return <>{target} disputed a payment with their bank</>;
    case "dispute_closed":
      // The detail chip says who won (won: the plan is back; lost: it stays ended).
      return <>The bank decided {target}&apos;s payment dispute</>;
    case "renewal_reminder_sent":
      // Sent by the daily job; the detail chip says which plan and when it renews.
      return <>&ldquo;Your plan renews soon&rdquo; emailed to {target}</>;
    case "plan_ending_email_sent":
      // Sent by the daily job; the detail chip says which plan and its last day.
      return <>&ldquo;Your plan ends soon&rdquo; emailed to {target}</>;
    case "email_preference_changed":
      // The detail chip says on or off.
      return <>{actor} changed their email choice</>;
    case "role_changed":
      // The detail chip says from which role to which.
      return (
        <>
          {actor} changed {target}&apos;s role
        </>
      );
    case "admin_demoted":
      return (
        <>
          {actor} made admin {target} a regular user
        </>
      );
    case "account_suspended":
      return (
        <>
          {actor} suspended {target}&apos;s account
        </>
      );
    case "account_reactivated":
      return (
        <>
          {actor} reactivated {target}&apos;s account
        </>
      );
    case "account_locked":
      return (
        <>
          {target}&apos;s sign-in was locked after too many failed attempts
          (until they reset their password or are unlocked)
        </>
      );
    case "account_unlocked":
      return (
        <>
          {actor} unlocked sign-in for {target}
        </>
      );
    case "account_deleted":
      return (
        <>
          {actor} deleted {target}&apos;s account
        </>
      );
    case "password_reset":
      return (
        <>
          {actor} reset {target}&apos;s password
        </>
      );
    case "users_exported":
      return (
        <>
          {actor} downloaded the user list ({entry.targetName})
        </>
      );
    case "activity_exported":
      return (
        <>
          {actor} downloaded the activity log ({entry.targetName})
        </>
      );
    case "password_changed":
      return <>{actor} changed their password</>;
    case "user_registered":
      return <>{actor} signed up</>;
    case "email_verified":
      return <>{actor} confirmed their email</>;
    case "user_login":
      return <>{actor} signed in</>;
    case "user_login_failed":
      return (
        <>
          Failed sign-in for{" "}
          <strong className="text-ink-950">
            {entry.targetEmail || "an unknown email"}
          </strong>{" "}
          (wrong email or password)
        </>
      );
    case "logout":
      return <>{actor} signed out</>;
    case "account_closed":
      return (
        <>
          {actor} deleted their own account (closed now, deleted for good in{" "}
          {legal.deletionGraceDays} days)
        </>
      );
    case "account_restored":
      return <>{actor} logged in and chose to keep their account</>;
    case "account_erased":
      return (
        <>
          A closed account was deleted for good after {legal.deletionGraceDays}{" "}
          days
        </>
      );
    case "data_exported":
      return <>{actor} downloaded their data</>;
    case "terms_accepted":
      return <>{actor} agreed to the updated terms</>;
    case "profile_updated":
      return <>{actor} updated their profile</>;
    case "school_saved":
      return <>{actor} saved a school</>;
    case "school_unsaved":
      return <>{actor} removed a school from their saved list</>;
    case "application_added":
      return <>{actor} added a school to their applications</>;
    case "application_updated":
      return <>{actor} updated an application</>;
    case "application_removed":
      return <>{actor} removed a school from their applications</>;
    case "interview_prep_updated":
      return <>{actor} updated their interview prep</>;
    case "password_reset_requested":
      return <>{actor} asked for a password reset email</>;
    case "verification_code_resent":
      return <>{actor} asked for a new sign-up code</>;
  }
}

/** One entry: icon, sentence, the email and IP, and the time (with the date if asked). */
function EntryRow({
  entry,
  withDate = false,
}: {
  entry: Entry;
  withDate?: boolean;
}) {
  const { icon: Icon, tone } = STYLE[entry.action];
  const failed =
    entry.action.includes("login_failed") ||
    entry.action === "admin_login_locked";
  return (
    <li className="flex items-start gap-3 px-5 py-3.5">
      <span
        className={`grid size-9 shrink-0 place-items-center rounded-full ${tone}`}
      >
        <Icon aria-hidden="true" className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-ink-800 text-[15px] leading-snug">
          {describe(entry)}
        </p>
        {entry.detail && (
          <p className="text-ink-700 bg-ink-50 mt-1 inline-block rounded-lg px-2 py-0.5 text-sm">
            {entry.detail}
          </p>
        )}
        <p className="text-ink-600 mt-0.5 text-xs">
          {[!failed && entry.actorEmail, entry.ip && `IP ${entry.ip}`]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>
      <time
        dateTime={entry.createdAt}
        className="text-ink-600 shrink-0 text-right text-sm tabular-nums"
      >
        {withDate && (
          <span className="block text-xs">{dayLabel(entry.createdAt)}</span>
        )}
        {timeLabel(entry.createdAt)}
      </time>
    </li>
  );
}

/**
 * One account's history on its admin page: sign-up, sign-ins and sign-outs, failed sign-ins,
 * password changes, and what staff did to it. Newest first.
 */
export function UserActivity({ userId }: { userId: string }) {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ActivityPage | null>(null);
  const [failed, setFailed] = useState(false);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const query = page > 1 ? `?page=${page}` : "";
    api<ActivityPage>(
      `/api/admin/users/${encodeURIComponent(userId)}/activity${query}`,
      { signal: controller.signal },
    )
      .then((result) => {
        setData(result);
        setFailed(false);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error(error);
        setFailed(true);
      });
    return () => controller.abort();
  }, [userId, page, refresh]);

  const totalPages = data
    ? Math.max(1, Math.ceil(data.total / data.pageSize))
    : 1;

  return (
    <section
      aria-labelledby="user-activity"
      className="border-ink-100 overflow-hidden rounded-3xl border bg-white shadow-[0_16px_40px_-24px_rgb(11_53_80/0.5)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
        <h2
          id="user-activity"
          className="font-display text-ink-950 text-xl font-semibold tracking-tight"
        >
          Activity
          {data && (
            <span className="text-ink-600 ml-2 font-sans text-sm font-normal">
              {data.total} {data.total === 1 ? "entry" : "entries"}
            </span>
          )}
        </h2>
        <button
          type="button"
          onClick={() => setRefresh((n) => n + 1)}
          className="text-aqua-700 hover:bg-aqua-50 inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold"
        >
          <RefreshCw aria-hidden="true" className="size-4" />
          Refresh
        </button>
      </div>
      <p className="text-ink-600 px-5 pt-1 text-sm sm:px-6">
        Everything this person did (sign-ins, profile changes, saved schools,
        applications, interview prep, passwords) and what staff did to their
        account.
      </p>
      <div className="mt-3">
        {failed ? (
          <div className="px-5 pb-5 sm:px-6">
            <Notice tone="error">
              We couldn&apos;t load the activity. Please try again.
            </Notice>
          </div>
        ) : !data ? (
          <PageSpinner className="min-h-32" />
        ) : data.entries.length === 0 ? (
          <p className="text-ink-600 px-5 pb-5 text-sm sm:px-6">
            Nothing recorded yet.
          </p>
        ) : (
          <>
            <ul className="divide-ink-100 border-ink-100 divide-y border-t">
              {data.entries.map((entry) => (
                <EntryRow key={entry.id} entry={entry} withDate />
              ))}
            </ul>
            {totalPages > 1 && (
              <div className="border-ink-100 border-t p-4">
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onChange={setPage}
                  label="Activity pages"
                />
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

function dayLabel(iso: string) {
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function timeLabel(iso: string) {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Super admins: what staff and applicants did, newest first, with filters and pages. */
export function ActivityLog() {
  const [filter, setFilter] = useState(0);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ActivityPage | null>(null);
  const [failed, setFailed] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [actor, setActor] = useState("");
  const [whoFilter, setWhoFilter] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [people, setPeople] = useState<Person[]>([]);

  // Admins and super admins, for the "Person" filter.
  useEffect(() => {
    const controller = new AbortController();
    api<{ staff: Person[] }>("/api/admin/staff", { signal: controller.signal })
      .then((data) => setPeople(data.staff))
      .catch((error: unknown) => {
        if (!controller.signal.aborted) console.error(error);
      });
    return () => controller.abort();
  }, []);

  const filterParams = new URLSearchParams();
  const actions = FILTERS[filter].actions;
  if (actions.length) filterParams.set("actions", actions.join(","));
  if (whoFilter) filterParams.set("who", whoFilter);
  if (actor) filterParams.set("actor", actor);
  if (from) filterParams.set("from", from);
  if (to) filterParams.set("to", to);
  const filterKey = filterParams.toString();

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams(filterKey);
    if (page > 1) params.set("page", String(page));
    api<ActivityPage>(`/api/admin/activity?${params}`, {
      signal: controller.signal,
    })
      .then((result) => {
        setData(result);
        setFailed(false);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error(error);
        setFailed(true);
      });
    return () => controller.abort();
  }, [filterKey, page, refresh]);

  const totalPages = data
    ? Math.max(1, Math.ceil(data.total / data.pageSize))
    : 1;

  // Entries grouped under a heading per day.
  const days: { label: string; entries: Entry[] }[] = [];
  for (const entry of data?.entries ?? []) {
    const label = dayLabel(entry.createdAt);
    const last = days[days.length - 1];
    if (last?.label === label) last.entries.push(entry);
    else days.push({ label, entries: [entry] });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Show" className="flex flex-wrap gap-2">
          {FILTERS.map((option, i) => (
            <button
              key={option.label}
              type="button"
              aria-pressed={filter === i}
              onClick={() => {
                setFilter(i);
                setPage(1);
              }}
              className={`min-h-9 rounded-full border px-4 text-sm font-semibold transition-colors ${
                filter === i
                  ? "border-aqua-700 bg-aqua-700 text-white"
                  : "border-ink-200 text-ink-800 hover:border-aqua-500 bg-white"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setRefresh((n) => n + 1)}
          className="text-aqua-700 hover:bg-aqua-50 inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold"
        >
          <RefreshCw aria-hidden="true" className="size-4" />
          Refresh
        </button>
      </div>

      <div className="border-ink-100 flex flex-wrap items-end gap-3 rounded-2xl border bg-white p-4">
        <label>
          <span className="text-ink-700 mb-1 block text-xs font-semibold">
            Who
          </span>
          <select
            value={whoFilter}
            onChange={(e) => {
              setWhoFilter(e.target.value);
              setPage(1);
            }}
            className="border-ink-200 text-ink-900 focus:border-aqua-600 min-h-10 rounded-xl border bg-white px-2.5 text-sm"
          >
            {WHO.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className="min-w-0 flex-1 basis-48">
          <span className="text-ink-700 mb-1 block text-xs font-semibold">
            Staff member
          </span>
          <select
            value={actor}
            onChange={(e) => {
              setActor(e.target.value);
              setPage(1);
            }}
            className="border-ink-200 text-ink-900 focus:border-aqua-600 min-h-10 w-full rounded-xl border bg-white px-2.5 text-sm"
          >
            <option value="">Everyone</option>
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {`${person.firstName} ${person.lastName}`.trim() ||
                  person.email}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="text-ink-700 mb-1 block text-xs font-semibold">
            From
          </span>
          <input
            type="date"
            value={from}
            max={to || undefined}
            onChange={(e) => {
              setFrom(e.target.value);
              setPage(1);
            }}
            className="border-ink-200 text-ink-900 focus:border-aqua-600 min-h-10 rounded-xl border bg-white px-2.5 text-sm"
          />
        </label>
        <label>
          <span className="text-ink-700 mb-1 block text-xs font-semibold">
            To
          </span>
          <input
            type="date"
            value={to}
            min={from || undefined}
            onChange={(e) => {
              setTo(e.target.value);
              setPage(1);
            }}
            className="border-ink-200 text-ink-900 focus:border-aqua-600 min-h-10 rounded-xl border bg-white px-2.5 text-sm"
          />
        </label>
        {(whoFilter || actor || from || to) && (
          <button
            type="button"
            onClick={() => {
              setWhoFilter("");
              setActor("");
              setFrom("");
              setTo("");
              setPage(1);
            }}
            className="text-aqua-700 hover:text-ink-900 min-h-10 text-sm font-semibold"
          >
            Clear
          </button>
        )}
        <a
          href={`/api/admin/activity/export?${filterKey}`}
          download
          className="border-ink-200 text-ink-900 hover:border-aqua-600 ml-auto inline-flex min-h-10 items-center gap-1.5 rounded-xl border bg-white px-3 text-sm font-semibold"
        >
          <Download aria-hidden="true" className="text-aqua-700 size-4" />
          Download CSV
        </a>
      </div>

      {failed && (
        <Notice tone="error">
          We couldn&apos;t load the activity. Please try again.
        </Notice>
      )}

      <p className="text-ink-600 text-sm" aria-live="polite">
        {data
          ? `${data.total} ${data.total === 1 ? "entry" : "entries"}`
          : "Loading…"}
      </p>

      {!data ? (
        <PageSpinner label="Loading activity…" />
      ) : data.entries.length === 0 ? (
        <p className="border-ink-200 text-ink-700 rounded-2xl border border-dashed bg-white p-8 text-center">
          Nothing here yet.
        </p>
      ) : (
        <div className="space-y-5">
          {days.map((day) => (
            <section
              key={day.label}
              aria-label={day.label}
              className="border-ink-100 overflow-hidden rounded-3xl border bg-white shadow-[0_16px_40px_-24px_rgb(11_53_80/0.5)]"
            >
              <h2 className="text-ink-700 border-ink-100 border-b bg-[#f1f8fd] px-5 py-2.5 text-xs font-bold tracking-[0.12em] uppercase">
                {day.label}
              </h2>
              <ul className="divide-ink-100 divide-y">
                {day.entries.map((entry) => (
                  <EntryRow key={entry.id} entry={entry} />
                ))}
              </ul>
            </section>
          ))}
          <Pagination
            page={page}
            totalPages={totalPages}
            onChange={setPage}
            label="Activity pages"
          />
        </div>
      )}
    </div>
  );
}
