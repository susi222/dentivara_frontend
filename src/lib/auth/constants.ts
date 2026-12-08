/**
 * Name of the httpOnly session cookie set by the backend (backend/src/auth/session.ts).
 * The frontend only checks that it exists and forwards it to the backend; it never reads it.
 */
export const SESSION_COOKIE = "dentivara_session";
