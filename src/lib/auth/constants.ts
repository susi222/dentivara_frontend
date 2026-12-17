/**
 * Name of the httpOnly session cookie set by the backend (backend/src/auth/session.ts).
 * The frontend only checks that it exists and forwards it to the backend; it never reads it.
 */
export const SESSION_COOKIE = "dentivara_session";

/**
 * Name of the httpOnly cookie for a sign-up waiting for its email code (backend
 * src/auth/pending-signup.ts). No account exists until the code is entered.
 */
export const SIGNUP_COOKIE = "dentivara_signup";
