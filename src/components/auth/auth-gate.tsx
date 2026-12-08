import { requireUser } from "@/lib/auth/dal";

/**
 * Verifies the session against the database and redirects to /login when it is missing or
 * expired. proxy.ts only checks that a cookie exists; render this on every protected page
 * whose content does not already call requireUser().
 */
export async function AuthGate() {
  await requireUser();
  return null;
}
