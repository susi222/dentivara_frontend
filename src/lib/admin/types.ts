import type { Application, Profile, Readiness } from "@/lib/profile/types";

export type Role = "user" | "admin" | "super_admin";

export const ROLE_LABELS: Record<Role, string> = {
  user: "Applicant",
  admin: "Admin",
  super_admin: "Super admin",
};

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
};
