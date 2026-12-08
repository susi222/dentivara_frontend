"use client";

import { LoaderCircle, LogOut } from "lucide-react";
import { useTransition } from "react";
import { clearCompareSelection } from "@/components/schools/compare-selection";
import { logOut } from "@/lib/auth/client";

/** Profile-menu item that ends the session on the backend, then shows the login page with a confirmation. */
export function LogoutButton({
  redirectTo = "/login?loggedOut=1",
}: {
  /** Where to go after logging out (admins: the admin login). */
  redirectTo?: string;
}) {
  const [pending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      await logOut();
      clearCompareSelection();
      // A full page load, not a client-side navigation: it discards every page Next.js kept
      // alive in memory (which may show the previous user's data) and can't race with a
      // re-render of the current page, which would redirect to /login without the message.
      window.location.assign(redirectTo);
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      role="menuitem"
      className="text-ink-900 hover:bg-ink-100 focus-visible:bg-ink-100 flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 text-sm font-semibold disabled:opacity-70"
    >
      {pending ? (
        <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
      ) : (
        <LogOut aria-hidden="true" className="size-4" />
      )}
      Log out
    </button>
  );
}
