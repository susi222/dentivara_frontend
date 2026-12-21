import { NextResponse, type NextRequest } from "next/server";
import { homeFor, isAdminRole, isInstructorRole } from "@/lib/admin/types";
import { SESSION_COOKIE, SIGNUP_COOKIE } from "@/lib/auth/constants";
import { BACKEND_URL } from "@/lib/backend";
import { isCrossSiteChange } from "@/lib/same-origin";

/** Pages for signed-out visitors; signed-in users are sent to their dashboard instead. */
const GUEST_PAGES = new Set(["/", "/login", "/register"]);

/**
 * Runs before the matched pages render.
 * - API calls: changes sent from another website are refused; the rest go to the backend.
 * - Landing, login and sign-up: a signed-in user goes straight to /dashboard. The session is
 *   verified with the backend first, so a stale cookie can't cause a redirect loop; it is
 *   cleared and the page is shown normally.
 * - Protected pages: visitors without a valid session are sent to /login?next=<the page>, so
 *   logging in brings them back to it. If the backend can't answer, the page itself checks.
 * - Sign-up makes no account until the emailed code is entered: while a sign-up waits for
 *   its code (sign-up cookie, no session), protected pages send them to /verify-email. Older
 *   accounts still unconfirmed only get /verify-email too. Once confirmed, it sends them on.
 * - Each role has its own pages: admins the admin area (/admin), doctor and general
 *   instructors /instructor, applicants the rest. Opening another role's page sends them to
 *   their own home (homeFor).
 */
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (path === "/api" || path.startsWith("/api/")) {
    if (!isCrossSiteChange(request.method, request.headers)) {
      return NextResponse.next();
    }
    return NextResponse.json(
      { error: "This request came from another website, so it was refused." },
      { status: 403 },
    );
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const adminArea = path === "/admin" || path.startsWith("/admin/");
  const instructorArea =
    path === "/instructor" || path.startsWith("/instructor/");
  const verifyPage = new URL("/verify-email", request.url);

  if (path === "/verify-email") {
    // No account yet: the page shows the sign-up waiting for its code, or sends them to sign up.
    if (!token) return NextResponse.next();
    const session = await checkSession(token);
    if (session.status === "valid" && session.emailVerified) {
      return NextResponse.redirect(new URL(homeFor(session.role), request.url));
    }
    if (session.status === "invalid") {
      const response = NextResponse.redirect(new URL("/login", request.url));
      response.cookies.delete(SESSION_COOKIE);
      return response;
    }
    return NextResponse.next();
  }

  if (GUEST_PAGES.has(path)) {
    if (!token) return NextResponse.next();

    const session = await checkSession(token);
    if (session.status === "valid") {
      const home = !session.emailVerified
        ? "/verify-email"
        : homeFor(session.role);
      return NextResponse.redirect(new URL(home, request.url));
    }
    const response = NextResponse.next();
    if (session.status === "invalid") response.cookies.delete(SESSION_COOKIE);
    return response;
  }

  // Every account, admins included, signs in on the one login page.
  const login = new URL("/login", request.url);
  // The old admin login page is gone: send it to plain /login, not back to itself.
  if (path !== "/admin/login") {
    login.searchParams.set("next", `${path}${request.nextUrl.search}`);
  }
  if (!token) {
    // Signed up but the emailed code isn't entered yet (no account exists): finish that first.
    if (request.cookies.get(SIGNUP_COOKIE)?.value) {
      return NextResponse.redirect(verifyPage);
    }
    return NextResponse.redirect(login);
  }

  // Admins opening an applicant or instructor page go to the admin area instead; instructors
  // opening an applicant page go to their home, and applicants opening /instructor to theirs.
  if (!adminArea) {
    const session = await checkSession(token);
    if (
      session.status === "valid" &&
      (isAdminRole(session.role) ||
        isInstructorRole(session.role) !== instructorArea)
    ) {
      return NextResponse.redirect(new URL(homeFor(session.role), request.url));
    }
    if (session.status === "valid" && !session.emailVerified) {
      return NextResponse.redirect(verifyPage);
    }
    // An old session (e.g. opening a shared link weeks later): log in, then back to this page.
    if (session.status === "invalid") {
      const response = NextResponse.redirect(login);
      response.cookies.delete(SESSION_COOKIE);
      return response;
    }
  }
  return NextResponse.next();
}

/**
 * Asks the backend whether a session token is still valid. "unknown" (backend unreachable or
 * erroring) leaves the visitor on the page they asked for rather than blocking it.
 */
async function checkSession(token: string): Promise<{
  status: "valid" | "invalid" | "unknown";
  role?: string;
  emailVerified?: boolean;
}> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/auth/me`, {
      headers: { cookie: `${SESSION_COOKIE}=${token}` },
      cache: "no-store",
    });
    if (res.ok) {
      const data: { user?: { role?: string; emailVerified?: boolean } } =
        await res.json().catch(() => ({}));
      return {
        status: "valid",
        role: data.user?.role,
        // Missing (an older backend): treated as confirmed, so nobody is locked out.
        emailVerified: data.user?.emailVerified !== false,
      };
    }
    if (res.status === 401) return { status: "invalid" };
    return { status: "unknown" };
  } catch {
    return { status: "unknown" };
  }
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/register",
    "/verify-email",
    "/dashboard/:path*",
    "/schools/:path*",
    "/compare/:path*",
    "/saved/:path*",
    "/profile/:path*",
    "/plan/:path*",
    "/preparation/:path*",
    "/applications/:path*",
    "/interview-prep/:path*",
    "/admin/:path*",
    "/instructor/:path*",
    // Browsers send Origin with every change, so plain reads skip this step.
    { source: "/api/:path*", has: [{ type: "header", key: "origin" }] },
  ],
};
