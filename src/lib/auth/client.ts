import type { AuthField, AuthFormState } from "./validation";

type AuthEndpoint = "/api/auth/login" | "/api/auth/register";

/**
 * Sends a login or sign-up form to the backend. On success the backend sets the session cookie
 * and this returns null; otherwise it returns the form state to display (field errors from
 * the backend, or a message), keeping what the user typed except passwords.
 */
export async function submitAuthForm(
  endpoint: AuthEndpoint,
  formData: FormData,
): Promise<AuthFormState | null> {
  const body = Object.fromEntries(
    Array.from(formData, ([key, value]) => [key, String(value)]),
  );
  const values = {
    firstName: body.firstName,
    lastName: body.lastName,
    email: body.email,
    phone: body.phone,
  };

  let res: Response;
  try {
    res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    return {
      message:
        "We couldn't reach the server. Check your connection and try again.",
      values,
    };
  }
  if (res.ok) return null;

  const data: {
    errors?: Partial<Record<AuthField, string[]>>;
    message?: string;
    code?: string;
    deleteOn?: string;
  } = await res.json().catch(() => ({}));
  // 409: an account already uses this email and/or phone number (named in errors).
  if (data.errors) {
    return {
      errors: data.errors,
      code: res.status === 409 ? "account_exists" : undefined,
      values,
    };
  }
  return {
    message: data.message ?? "Something went wrong. Please try again.",
    code: data.code,
    deleteOn: data.deleteOn,
    values,
  };
}

/** True from pressing Log out until the next page opens: see redirectToLogin. */
let loggingOut = false;

/**
 * Sends the user to the login page with a full page load, used when the API reports that the
 * session has ended (401). A full load (not a client-side navigation) discards pages Next.js
 * kept in memory, which may show the signed-out user's data, and leaves clean browser history.
 * The current page goes along as ?next=, so logging in returns to it.
 *
 * Does nothing while logging out: data still loading then gets a 401 too, and would replace the
 * "you're logged out" page that is about to open.
 */
export function redirectToLogin(): void {
  if (loggingOut) return;
  const { pathname, search } = window.location;
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign(
    `/login?next=${encodeURIComponent(pathname + search)}`,
  );
}

/** Ends the session on the backend. */
export async function logOut(): Promise<void> {
  loggingOut = true;
  // The Back button can bring this page back exactly as it was left.
  window.addEventListener("pageshow", () => (loggingOut = false), {
    once: true,
  });
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } catch (error) {
    loggingOut = false;
    throw error;
  }
}
