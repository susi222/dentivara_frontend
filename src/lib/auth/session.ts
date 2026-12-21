import { cookies } from "next/headers";
import { cache } from "react";
import { BACKEND_URL } from "@/lib/backend";
import { SESSION_COOKIE, SIGNUP_COOKIE } from "./constants";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  /** "user" for applicants; "admin" and "super_admin" can open /admin. */
  role: "user" | "admin" | "super_admin" | (string & {});
  /** False: an applicant who must agree to the updated terms before using the app. */
  termsUpToDate: boolean;
  /**
   * False: an applicant who signed up but hasn't entered the code emailed to them yet. They can
   * only open /verify-email until they do. Always true for staff.
   */
  emailVerified: boolean;
  /** The plan in force now ("free" once a paid plan has run out). Staff have no limits. */
  plan: "free" | "monthly" | "yearly" | "pro" | "premium";
};

/**
 * GET /api/auth/me, asked up to three times while the backend is busy (5xx or unreachable):
 * every page needs this answer, so one busy moment must not break the whole page.
 */
async function askBackend(token: string): Promise<Response> {
  const waits = [500, 1_500];
  for (let attempt = 0; ; attempt++) {
    const last = attempt === waits.length;
    try {
      const res = await fetch(`${BACKEND_URL}/api/auth/me`, {
        headers: { cookie: `${SESSION_COOKIE}=${token}` },
        cache: "no-store",
      });
      if (last || res.status < 500) return res;
    } catch (error) {
      if (last) throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, waits[attempt]));
  }
}

/**
 * The signed-in user, or null. Asks the backend (GET /api/auth/me) to verify the session cookie
 * against the database, so logged-out or expired sessions are rejected. Cached per request.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const res = await askBackend(token);
  if (res.status === 401) return null;
  if (!res.ok) throw new Error(`Backend /api/auth/me failed (${res.status})`);
  const data: { user: CurrentUser } = await res.json();
  return data.user;
});

/**
 * The email of the sign-up waiting for its code in this browser (GET /api/auth/signup), or
 * null when there is none: no sign-up cookie, or it expired or was replaced.
 */
export async function pendingSignupEmail(): Promise<string | null> {
  const token = (await cookies()).get(SIGNUP_COOKIE)?.value;
  if (!token) return null;
  const res = await fetch(`${BACKEND_URL}/api/auth/signup`, {
    headers: { cookie: `${SIGNUP_COOKIE}=${token}` },
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (!res.ok)
    throw new Error(`Backend /api/auth/signup failed (${res.status})`);
  const data: { email: string } = await res.json();
  return data.email;
}
