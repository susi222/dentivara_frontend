"use client";

import { PageSpinner } from "@/components/ui/page-spinner";
import {
  ArrowUpDown,
  ChevronRight,
  Download,
  Funnel,
  X,
  ClipboardList,
  Gauge,
  Gem,
  GraduationCap,
  LogIn,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { PLAN_NAMES, type PlanId } from "@/content/plans";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Notice } from "@/components/auth/notice";
import { initials } from "@/components/layout/profile-menu";
import { Pagination } from "@/components/schools/pagination";
import { StatTiles } from "@/components/ui/stat-tiles";
import {
  isInstructorRole,
  ROLE_LABELS,
  type AdminStats,
  type AdminUser,
  type AdminUserPage,
  type AssignableRole,
} from "@/lib/admin/types";
import { api } from "@/lib/profile/api";
import {
  EXAM_STATUS_LABELS,
  STATE_OPTIONS,
  TIME_ZONE_LABELS,
} from "@/lib/profile/types";
import { displayName, formatDate, timeAgo } from "./format";
import { RoleSelect } from "./role-select";

const SEARCH_DELAY_MS = 250;

const EXAM_OPTIONS = Object.entries(EXAM_STATUS_LABELS).map(
  ([value, label]) => ({ value, label }),
);

/** The filters, as their URL names, with the choices for each ("" = any). */
const FILTERS = [
  {
    key: "role",
    label: "Role",
    options: [
      { value: "user", label: ROLE_LABELS.user },
      { value: "doctor_instructor", label: ROLE_LABELS.doctor_instructor },
      { value: "general_instructor", label: ROLE_LABELS.general_instructor },
    ],
  },
  {
    key: "plan",
    label: "Plan",
    options: [
      { value: "free", label: "Free" },
      { value: "paid", label: "Any paid plan" },
      { value: "monthly", label: "Monthly" },
      { value: "yearly", label: "Yearly" },
      { value: "pro", label: "Pro" },
      { value: "premium", label: "Premium" },
    ],
  },
  {
    key: "state",
    label: "State",
    options: [...STATE_OPTIONS].map((s) => ({ value: s, label: s })),
  },
  {
    key: "readiness",
    label: "Readiness",
    options: [
      { value: "0-24", label: "0–24%" },
      { value: "25-49", label: "25–49%" },
      { value: "50-74", label: "50–74%" },
      { value: "75-100", label: "75–100%" },
    ],
  },
  { key: "inbde", label: "iNBDE", options: EXAM_OPTIONS },
  { key: "toefl", label: "TOEFL", options: EXAM_OPTIONS },
  {
    key: "applying",
    label: "Applying",
    options: [
      { value: "yes", label: "Applying to schools" },
      { value: "no", label: "Not applying yet" },
    ],
  },
  {
    key: "status",
    label: "Status",
    options: [
      { value: "active", label: "Active" },
      { value: "suspended", label: "Suspended" },
      { value: "closing", label: "Being deleted" },
    ],
  },
  {
    key: "joined",
    label: "Joined",
    options: [
      { value: "7", label: "Last 7 days" },
      { value: "30", label: "Last 30 days" },
      { value: "90", label: "Last 90 days" },
    ],
  },
] as const;
type FilterKey = (typeof FILTERS)[number]["key"];
type Filters = Partial<Record<FilterKey, string>>;

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "name", label: "Name (A–Z)" },
  { value: "readiness_high", label: "Readiness (high to low)" },
  { value: "readiness_low", label: "Readiness (low to high)" },
  { value: "last_active", label: "Last active" },
];

/** Values from the address bar, so the list comes back the same after opening a user. */
function filtersFromUrl(params: URLSearchParams): Filters {
  const filters: Filters = {};
  for (const filter of FILTERS) {
    const value = params.get(filter.key);
    if (value && filter.options.some((o) => o.value === value)) {
      filters[filter.key] = value;
    }
  }
  return filters;
}

/**
 * The admin's list of users (applicants and instructors): search by name, email or phone, filter by
 * role, state, readiness, exams, applying and joined date, sort, 20 to a page. Super admins
 * can change each person's role from the list. The choices are kept in the address bar.
 */
export function AdminUserList({
  superAdmin = false,
}: {
  /** Super admins can download the list as CSV and change roles. */
  superAdmin?: boolean;
}) {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [debounced, setDebounced] = useState(query.trim());
  const [filters, setFilters] = useState<Filters>(() =>
    filtersFromUrl(searchParams),
  );
  const [sort, setSort] = useState(() => {
    const value = searchParams.get("sort");
    return SORTS.some((s) => s.value === value) ? (value as string) : "newest";
  });
  const [page, setPage] = useState(() => {
    const value = Number(searchParams.get("page"));
    return Number.isInteger(value) && value > 0 ? value : 1;
  });
  const [data, setData] = useState<AdminUserPage | null>(null);
  const [failed, setFailed] = useState(false);

  // A role changed from the list: the row shows the new role (and its confirmation) until the
  // list next loads; someone made an admin then moves to the Admins page.
  function roleChanged(id: string, role: AssignableRole) {
    setData(
      (current) =>
        current && {
          ...current,
          users: current.users.map((u) => (u.id === id ? { ...u, role } : u)),
        },
    );
  }

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [query]);

  const params = new URLSearchParams();
  if (debounced) params.set("q", debounced);
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value);
  }
  if (sort !== "newest") params.set("sort", sort);
  if (page > 1) params.set("page", String(page));
  const key = params.toString();
  // The download takes the same search, filters and sort, without the page.
  const exportParams = new URLSearchParams(params);
  exportParams.delete("page");
  const exportKey = exportParams.toString();
  const activeFilters = Object.values(filters).filter(Boolean).length;

  // Keep the address bar in step, without reloading.
  useEffect(() => {
    window.history.replaceState(null, "", key ? `?${key}` : location.pathname);
  }, [key]);

  function setFilter(name: FilterKey, value: string) {
    setFilters((current) => ({ ...current, [name]: value || undefined }));
    setPage(1);
  }

  function clearFilters() {
    setFilters({});
    setQuery("");
    setDebounced("");
    setPage(1);
  }

  useEffect(() => {
    const controller = new AbortController();
    api<AdminUserPage>(`/api/admin/users?${key}`, {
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
  }, [key]);

  const totalPages = data
    ? Math.max(1, Math.ceil(data.total / data.pageSize))
    : 1;
  return (
    <div className="space-y-5">
      <AdminStats
        plan={filters.plan}
        onPlan={(plan) => setFilter("plan", plan)}
      />

      <div className="relative">
        <label htmlFor="user-search" className="sr-only">
          Search users
        </label>
        <Search
          aria-hidden="true"
          className="text-ink-600 pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2"
        />
        <input
          id="user-search"
          type="search"
          maxLength={100}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
          placeholder="Search by name, email or phone…"
          className="border-ink-100 text-ink-900 placeholder:text-ink-600 focus:border-aqua-500 focus:ring-aqua-100 min-h-13 w-full rounded-2xl border bg-white pr-4 pl-12 text-[15px] shadow-[0_10px_28px_-18px_rgb(11_53_80/0.45)] focus:ring-4 focus:outline-none"
        />
      </div>

      <section
        aria-label="Filters"
        className="border-ink-100 rounded-2xl border bg-white p-4 shadow-[0_10px_28px_-20px_rgb(11_53_80/0.45)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-ink-950 flex items-center gap-2 text-sm font-semibold">
            <Funnel aria-hidden="true" className="text-aqua-700 size-4" />
            Filters
            {activeFilters > 0 && (
              <span className="bg-aqua-700 rounded-full px-2 py-0.5 text-xs text-white">
                {activeFilters}
              </span>
            )}
          </p>
          {(activeFilters > 0 || debounced) && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-aqua-700 hover:text-ink-900 inline-flex items-center gap-1 text-sm font-semibold"
            >
              <X aria-hidden="true" className="size-4" />
              Clear filters
            </button>
          )}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {FILTERS.map((filter) => (
            <label key={filter.key} className="block min-w-0">
              <span className="text-ink-700 mb-1 block text-xs font-semibold">
                {filter.label}
              </span>
              <select
                value={filters[filter.key] ?? ""}
                onChange={(e) => setFilter(filter.key, e.target.value)}
                className={`text-ink-900 focus:border-aqua-600 min-h-10 w-full truncate rounded-xl border bg-white px-2.5 text-sm ${
                  filters[filter.key] ? "border-aqua-600" : "border-ink-200"
                }`}
              >
                <option value="">Any</option>
                {filter.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </section>

      {failed && (
        <Notice tone="error">
          We couldn&apos;t load users. Please try again.
        </Notice>
      )}

      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2
          className="font-display text-ink-950 text-2xl font-semibold tracking-tight"
          aria-live="polite"
        >
          {data
            ? `${data.total} ${data.total === 1 ? "user" : "users"}`
            : "Users"}
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          {/* Admins and super admins; every download is logged in Activity. */}
          <a
            href={`/api/admin/users/export?${exportKey}`}
            download
            className="border-ink-200 text-ink-900 hover:border-aqua-600 inline-flex min-h-10 items-center gap-1.5 rounded-xl border bg-white px-3 text-sm font-semibold"
          >
            <Download aria-hidden="true" className="text-aqua-700 size-4" />
            Download CSV
          </a>
          <label className="text-ink-700 flex items-center gap-2 text-sm font-semibold">
            <ArrowUpDown aria-hidden="true" className="text-aqua-700 size-4" />
            Sort by
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="border-ink-200 text-ink-900 focus:border-aqua-600 min-h-10 rounded-xl border bg-white px-2.5 text-sm font-normal"
            >
              {SORTS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {!data ? (
        <PageSpinner label="Loading users…" />
      ) : data.users.length === 0 ? (
        <p className="border-ink-200 text-ink-700 rounded-2xl border border-dashed bg-white p-8 text-center">
          {debounced || activeFilters
            ? "No users match these filters."
            : "No applicants have signed up yet."}
        </p>
      ) : (
        <>
          {/* Wide screens: a table. If it is wider than the screen it scrolls sideways (nothing
              is cut off), and the open arrow stays pinned to the right edge. */}
          <div className="border-ink-100 hidden overflow-x-auto rounded-3xl border bg-white shadow-[0_16px_40px_-24px_rgb(11_53_80/0.5)] lg:block">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">
                Users and their profile details
              </caption>
              <thead className="from-aqua-50 to-aqua-100 text-ink-950 bg-gradient-to-r">
                <tr>
                  {[
                    "User",
                    "Role",
                    "Phone",
                    "Location",
                    "Exams",
                    "Readiness",
                    "Schools",
                    "Last active",
                  ].map((heading) => (
                    <th
                      key={heading}
                      scope="col"
                      className="px-3 py-3.5 font-semibold whitespace-nowrap first:pl-5"
                    >
                      {heading}
                    </th>
                  ))}
                  <th
                    scope="col"
                    className="from-aqua-50 to-aqua-100 sticky right-0 w-14 bg-gradient-to-r px-3"
                  >
                    <span className="sr-only">Open</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.users.map((user) => (
                  <UserRow
                    key={user.id}
                    user={user}
                    superAdmin={superAdmin}
                    onRoleChanged={roleChanged}
                  />
                ))}
              </tbody>
            </table>
          </div>

          {/* Phones and tablets: cards */}
          <ul className="space-y-3 lg:hidden">
            {data.users.map((user) => (
              <li key={user.id}>
                <UserCard
                  user={user}
                  superAdmin={superAdmin}
                  onRoleChanged={roleChanged}
                />
              </li>
            ))}
          </ul>

          <Pagination
            page={page}
            totalPages={totalPages}
            onChange={setPage}
            label="User list pages"
          />
        </>
      )}
    </div>
  );
}

function href(user: AdminUser) {
  return `/admin/users/${user.id}`;
}

type RowProps = {
  user: AdminUser;
  superAdmin: boolean;
  onRoleChanged: (id: string, role: AssignableRole) => void;
};

/** The role: a dropdown for super admins, a label for admins. */
function RoleCell({ user, superAdmin, onRoleChanged }: RowProps) {
  if (!superAdmin) {
    return <span className="text-ink-800">{ROLE_LABELS[user.role]}</span>;
  }
  return (
    // Above the link that makes the whole row clickable.
    <div className="relative z-10">
      <RoleSelect
        compact
        role={user.role as AssignableRole}
        account={{
          id: user.id,
          name: displayName(user.profile),
          email: user.profile.email,
        }}
        onChanged={(role) => onRoleChanged(user.id, role)}
      />
    </div>
  );
}

function UserRow(props: RowProps) {
  const { user } = props;
  const { profile } = user;
  return (
    <tr className="border-ink-100 hover:bg-aqua-50/60 group relative border-t even:bg-[#f7fbfe]">
      <td className="py-3 pr-3 pl-5">
        <Link
          href={href(user)}
          className="flex items-center gap-3 after:absolute after:inset-0"
        >
          <Avatar name={displayName(profile)} />
          <span className="max-w-56 min-w-0 xl:max-w-72">
            <span className="text-ink-950 flex items-center gap-2 font-semibold group-hover:underline">
              {displayName(profile) || "No name yet"}
              <PlanPill user={user} />
              {user.suspendedAt && <SuspendedPill />}
              {user.deleteOn && <DeletingPill on={user.deleteOn} />}
            </span>
            <span title={profile.email} className="text-ink-600 block truncate">
              {profile.email}
            </span>
          </span>
        </Link>
      </td>
      <td className="px-3 py-3">
        <RoleCell {...props} />
      </td>
      <td className="text-ink-800 px-3 py-3 whitespace-nowrap">
        {profile.phone || <Muted />}
      </td>
      <td className="text-ink-800 px-3 py-3">
        {profile.state || <Muted />}
        {profile.timeZone && (
          <span className="text-ink-600 block text-xs">
            {TIME_ZONE_LABELS[profile.timeZone]}
          </span>
        )}
      </td>
      <td className="text-ink-800 px-3 py-3 whitespace-nowrap">
        <span className="block">
          <span className="text-ink-600 text-xs">iNBDE </span>
          {EXAM_STATUS_LABELS[profile.inbdeStatus]}
        </span>
        <span className="block">
          <span className="text-ink-600 text-xs">TOEFL </span>
          {EXAM_STATUS_LABELS[profile.toeflStatus]}
          {profile.toeflIbtScore !== null && (
            <span className="text-ink-600 text-xs">
              {" "}
              (iBT {profile.toeflIbtScore})
            </span>
          )}
        </span>
      </td>
      <td className="px-3 py-3 whitespace-nowrap">
        <ReadinessBar percent={user.readiness.percent} />
      </td>
      <td className="text-ink-800 px-3 py-3 whitespace-nowrap tabular-nums">
        {user.applicationCount} applying
        <span className="text-ink-600 block text-xs">
          {user.savedCount} saved
        </span>
      </td>
      <td className="text-ink-800 px-3 py-3 whitespace-nowrap">
        <LastActive iso={user.lastLoginAt} />
        <span className="text-ink-600 block text-xs">
          Joined {formatDate(user.createdAt)}
        </span>
      </td>
      {/* Pinned to the right edge, so it is always in view: opens the user's details. */}
      <td className="group-hover:bg-aqua-50 sticky right-0 z-10 bg-white px-3 py-3 group-even:bg-[#f7fbfe] group-even:group-hover:bg-aqua-50">
        <Link
          href={href(user)}
          tabIndex={-1}
          aria-hidden="true"
          title="Open user details"
          className="bg-aqua-50 text-aqua-700 group-hover:bg-aqua-700 inline-flex size-9 items-center justify-center rounded-full transition-colors group-hover:text-white"
        >
          <ChevronRight className="size-5" />
        </Link>
      </td>
    </tr>
  );
}

function UserCard(props: RowProps) {
  const { user, superAdmin } = props;
  const { profile } = user;
  return (
    <div className="border-ink-100 hover:border-aqua-300 relative flex items-center gap-3 rounded-2xl border bg-white p-4 shadow-[0_12px_30px_-20px_rgb(11_53_80/0.5)]">
      <Avatar name={displayName(profile)} />
      <span className="min-w-0 flex-1">
        <span className="text-ink-950 flex flex-wrap items-center gap-2 font-semibold">
          {/* The whole card opens the user; the role dropdown sits above this link. */}
          <Link
            href={href(user)}
            className="after:absolute after:inset-0 after:rounded-2xl"
          >
            {displayName(profile) || "No name yet"}
          </Link>
          {!superAdmin && <RolePill role={user.role} />}
          <PlanPill user={user} />
          {user.suspendedAt && <SuspendedPill />}
          {user.deleteOn && <DeletingPill on={user.deleteOn} />}
        </span>
        <span className="text-ink-600 block truncate text-sm">
          {profile.email}
        </span>
        <span className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
          <ReadinessBar percent={user.readiness.percent} />
          <span className="text-ink-600 text-xs">
            Active: <LastActive iso={user.lastLoginAt} />
          </span>
        </span>
        {superAdmin && (
          <span className="mt-3 block">
            <RoleCell {...props} />
          </span>
        )}
      </span>
      <ChevronRight
        aria-hidden="true"
        className="text-ink-600 size-5 shrink-0"
      />
    </div>
  );
}

export function Avatar({
  name,
  large = false,
}: {
  name: string;
  large?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={`from-aqua-500 to-aqua-700 inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-semibold text-white ${
        large ? "size-16 text-xl" : "size-10 text-sm"
      }`}
    >
      {initials(name || "?")}
    </span>
  );
}

export function RolePill({ role }: { role: AdminUser["role"] }) {
  if (role === "user") return null;
  const instructor = isInstructorRole(role);
  const Icon = instructor ? GraduationCap : ShieldCheck;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-sans text-[11px] font-semibold tracking-normal ${
        role === "super_admin"
          ? "bg-amber-100 text-amber-800"
          : instructor
            ? "bg-violet-50 text-violet-700"
            : "bg-sky-50 text-sky-700"
      }`}
    >
      <Icon aria-hidden="true" className="size-3" />
      {ROLE_LABELS[role]}
    </span>
  );
}

function ReadinessBar({ percent }: { percent: number }) {
  return (
    <span className="flex items-center gap-2">
      <span
        aria-hidden="true"
        className="bg-aqua-100 h-1.5 w-16 overflow-hidden rounded-full"
      >
        <span
          className="bg-aqua-600 block h-full rounded-full"
          style={{ width: `${percent}%` }}
        />
      </span>
      <span className="text-ink-900 text-xs font-semibold tabular-nums">
        {percent}% ready
      </span>
    </span>
  );
}

/** "3 hours ago" with the exact time on hover; today's sign-ins in green. */
function LastActive({ iso }: { iso: string | null }) {
  const label = timeAgo(iso);
  // Within the last 24 hours ("Just now", "5 minutes ago", "3 hours ago").
  const recent = /^Just now$|(minute|hour)s? ago$/.test(label);
  return (
    <span
      title={iso ? new Date(iso).toLocaleString("en-US") : undefined}
      className={recent ? "font-semibold text-emerald-700" : undefined}
    >
      {label}
    </span>
  );
}

export function SuspendedPill() {
  return (
    <span className="bg-coral-100 text-coral-700 rounded-full px-2 py-0.5 text-[11px] font-semibold">
      Suspended
    </span>
  );
}

/** The applicant deleted their account; it is deleted for good on `on`. */
export function DeletingPill({ on }: { on: string }) {
  const day = new Date(on).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
  return (
    <span className="bg-coral-100 text-coral-700 rounded-full px-2 py-0.5 text-[11px] font-semibold">
      Deleting on {day}
    </span>
  );
}

function Muted() {
  return <span className="text-ink-600">Not entered</span>;
}

type Stats = AdminStats;

/** How often the figures refresh while the page is open. */
const STATS_REFRESH_MS = 60_000;

/**
 * Figures across all applicants (not just this page), refreshed every minute while the page is
 * open and visible.
 */
function AdminStats({
  plan,
  onPlan,
}: {
  /** The Plan filter in use, so its count shows as selected. */
  plan?: string;
  /** Filters the list by a plan (or clears it, with ""). */
  onPlan: (plan: string) => void;
}) {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    let controller = new AbortController();
    const load = () => {
      controller.abort();
      controller = new AbortController();
      api<Stats>("/api/admin/stats", { signal: controller.signal })
        .then(setStats)
        .catch((error: unknown) => {
          if (!controller.signal.aborted) console.error(error);
        });
    };
    load();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, STATS_REFRESH_MS);
    return () => {
      clearInterval(timer);
      controller.abort();
    };
  }, []);

  const dash = "–";
  const paid = stats?.plans
    ? stats.plans.monthly +
      stats.plans.yearly +
      stats.plans.pro +
      stats.plans.premium
    : null;
  return (
    <>
      <StatTiles
        label="Applicants at a glance"
        items={[
          {
            icon: Users,
            value: stats ? stats.applicants : dash,
            label: stats?.applicants === 1 ? "Applicant" : "Applicants",
            note: stats ? `+${stats.newThisWeek} this week` : undefined,
          },
          {
            icon: LogIn,
            value: stats ? stats.signedInToday : dash,
            label: "Signed in today",
            note: "In the last 24 hours",
            tone: "green",
          },
          {
            icon: ClipboardList,
            value: stats ? stats.applying : dash,
            label: "Applying to schools",
            note: "With at least one school",
            tone: "blue",
          },
          {
            icon: Gauge,
            value: stats ? `${stats.averageReadiness}%` : dash,
            label: "Average readiness",
            note: "Across all applicants",
            tone: "amber",
          },
        ]}
      />
      {stats?.plans && (
        <section
          aria-label="Applicants by plan"
          className="border-ink-100 flex flex-wrap items-center gap-2 rounded-2xl border bg-white px-4 py-3"
        >
          <span className="text-ink-950 mr-1 flex items-center gap-1.5 text-sm font-semibold">
            <Gem aria-hidden="true" className="text-aqua-700 size-4" />
            Plans
            <span className="text-ink-600 font-normal">
              · {paid} paid of {stats.applicants}
            </span>
          </span>
          {(["free", "monthly", "yearly", "pro", "premium"] as const).map(
            (id) => {
              const selected = plan === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onPlan(selected ? "" : id)}
                  title={
                    selected ? "Show every plan" : `Show only ${PLAN_NAMES[id]}`
                  }
                  className={`inline-flex min-h-9 items-center gap-2 rounded-full border px-3 text-sm font-medium transition-colors ${
                    selected
                      ? "border-ink-900 bg-ink-900 text-white"
                      : "border-ink-200 text-ink-900 hover:border-aqua-400 bg-white"
                  }`}
                >
                  {PLAN_NAMES[id]}
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${
                      selected ? "bg-white/20" : PLAN_TONES[id]
                    }`}
                  >
                    {stats.plans![id]}
                  </span>
                </button>
              );
            },
          )}
        </section>
      )}
    </>
  );
}

/** Each plan's colour, on its count and on the pill in the list. */
const PLAN_TONES: Record<PlanId, string> = {
  free: "bg-ink-100 text-ink-700",
  monthly: "bg-sky-100 text-sky-800",
  yearly: "bg-sky-100 text-sky-800",
  pro: "bg-aqua-100 text-aqua-800",
  premium: "bg-amber-100 text-amber-800",
};

/** An applicant's paid plan, next to their name (Free shows nothing, to keep the list calm). */
function PlanPill({ user }: { user: AdminUser }) {
  if (user.role !== "user" || !user.plan || user.plan === "free") return null;
  return (
    <span
      title={
        user.planExpiresAt
          ? `Ends ${formatDate(user.planExpiresAt)}`
          : undefined
      }
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${PLAN_TONES[user.plan]}`}
    >
      <Gem aria-hidden="true" className="size-3" />
      {PLAN_NAMES[user.plan]}
    </span>
  );
}
