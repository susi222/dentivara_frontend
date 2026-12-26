import type { PlanId, PlanSummary, ServiceId } from "@/content/plans";

/** GET /api/admin/stats: figures across all applicants. */
export type AdminStats = {
  applicants: number;
  newThisWeek: number;
  signedInToday: number;
  applying: number;
  averageReadiness: number;
  /** Applicants on each plan now (missing from an older server). */
  plans?: Record<PlanId, number>;
  /** Paid plans ending in the next 30 days (missing from an older server). */
  endingSoon?: number;
  /** Single services bought, of each kind (missing from an older server). */
  services?: Record<ServiceId, number>;
};
/** GET /api/admin/unsubscribes: why people turned off the tips emails. */
export type UnsubscribeReport = {
  total: number;
  last30Days: number;
  reasons: Record<
    | "too_many"
    | "not_relevant"
    | "not_asked"
    | "done_applying"
    | "other"
    | "none",
    number
  >;
  latest: {
    id: string;
    createdAt: string;
    source: "email_link" | "one_click" | "profile";
    reason: string | null;
    note: string | null;
    user: { id: string; name: string } | null;
  }[];
};
import type { Application, Profile, Readiness } from "@/lib/profile/types";

export type Role =
  "user" | "admin" | "super_admin" | "doctor_instructor" | "general_instructor";

export const ROLE_LABELS: Record<Role, string> = {
  user: "User",
  admin: "Admin",
  super_admin: "Super admin",
  doctor_instructor: "Doctor instructor",
  general_instructor: "General instructor",
};

/** The roles a super admin can give with the role dropdown, in its order. */
export const ASSIGNABLE_ROLES = [
  "user",
  "admin",
  "doctor_instructor",
  "general_instructor",
] as const satisfies readonly Role[];
export type AssignableRole = (typeof ASSIGNABLE_ROLES)[number];

/** What a role gets, for the "are you sure" question before changing it. */
export const ROLE_ACCESS: Record<AssignableRole, string> = {
  user: "They will use the applicant pages (dashboard, schools, applications).",
  admin: "They will use the admin area and can see every user's profile.",
  doctor_instructor: "They will see the doctor instructor home page.",
  general_instructor: "They will see the general instructor home page.",
};

/** Doctor and general instructors have their own home page, /instructor. */
export function isInstructorRole(role: string | undefined | null): boolean {
  return role === "doctor_instructor" || role === "general_instructor";
}

/** Where an account starts after signing in. */
export function homeFor(role: string | undefined | null): string {
  return isAdminRole(role)
    ? "/admin"
    : isInstructorRole(role)
      ? "/instructor"
      : "/dashboard";
}

/** Admins and super admins can open the admin pages. */
export function isAdminRole(role: string | undefined | null): boolean {
  return role === "admin" || role === "super_admin";
}

/** A user as the admin pages show them (GET /api/admin/users). */
export type AdminUser = {
  id: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
  /** When they last signed in (sign-up counts); null if never recorded. */
  lastLoginAt: string | null;
  /** When a super admin suspended the account; null: active. */
  suspendedAt: string | null;
  /** When sign-in was locked after too many failed attempts; null: not locked. */
  signInLockedAt: string | null;
  /** The applicant deleted their account: it is closed, and deleted for good on this date. */
  deleteOn: string | null;
  /** When they last agreed to the terms, and which version; null: not yet. */
  termsAcceptedAt: string | null;
  termsVersion: string | null;
  /** False: they have not agreed to the current version yet. */
  termsUpToDate: boolean;
  /** Exactly what the user entered on their Profile page. */
  profile: Profile;
  readiness: Readiness;
  savedCount: number;
  applicationCount: number;
  /** The plan in force now (Free once a paid plan ran out); missing from an older server. */
  plan?: PlanId;
  planExpiresAt?: string | null;
};

export type AdminUserPage = {
  users: AdminUser[];
  total: number;
  page: number;
  pageSize: number;
};

export type AdminUserDetail = {
  user: AdminUser;
  applications: Application[];
  /** The applicant's plan and purchases (missing from an older server). */
  plan?: PlanSummary | null;
};
