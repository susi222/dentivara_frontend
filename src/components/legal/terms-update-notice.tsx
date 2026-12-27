"use client";

import { FileText, LoaderCircle, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { clearCompareSelection } from "@/components/schools/compare-selection";
import { buttonClass } from "@/components/ui/button";
import { legal } from "@/content/legal";
import { logOut, redirectToLogin } from "@/lib/auth/client";

const link = "text-aqua-700 font-semibold underline underline-offset-2";

/**
 * Shown to an applicant who agreed to an older version of the terms (or none): what changed,
 * links to both pages, and an "I agree" box. It blocks the app until they agree or log out.
 *
 * On the Profile page it does not open by itself, so someone who doesn't agree can still
 * download their data or delete their account there; a small card offers to open it.
 */
export function TermsUpdateNotice() {
  const pathname = usePathname();
  const router = useRouter();
  const onProfile = pathname === "/profile";
  const dialog = useRef<HTMLDialogElement>(null);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function open() {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }

  useEffect(() => {
    if (!onProfile) open();
    else if (dialog.current?.open) dialog.current.close();
  }, [onProfile]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!agreed) {
      setError("Please tick the box to agree to the updated terms.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/account/terms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accept: true }),
      });
      if (res.status === 401) {
        redirectToLogin();
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      dialog.current?.close();
      // The page renders again without this notice: the user is now up to date.
      router.refresh();
    } catch {
      setError(
        "We couldn't save your agreement. Check your connection and try again.",
      );
      setBusy(false);
    }
  }

  async function leave() {
    setBusy(true);
    await logOut();
    clearCompareSelection();
    // A full page load, like the profile menu's Log out: it drops pages Next.js kept in
    // memory, which may hold this user's data.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/login?loggedOut=1");
  }

  return (
    <>
      {onProfile && (
        // A banner at the top of the page, in the normal flow, so it never covers the
        // Download and Delete controls further down. On wide screens it leaves room on the right
        // for the plan badge in the page's top-right corner, which would cover its button.
        <div
          role="status"
          className="border-coral-500/30 bg-coral-100 border-b px-5 py-3 sm:px-8 lg:pr-72"
        >
          <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <p className="text-ink-900 min-w-0 flex-1">
              You haven&apos;t agreed to our updated terms yet. You can still
              download your data or delete your account here.
            </p>
            <button
              type="button"
              onClick={open}
              className={buttonClass("primary", "min-h-10 px-4 py-2 text-sm")}
            >
              Review and agree
            </button>
          </div>
        </div>
      )}

      <dialog
        ref={dialog}
        aria-labelledby="terms-update-title"
        aria-describedby="terms-update-intro"
        // Escape must not dismiss it: agreeing (or logging out) is the way on.
        onCancel={(e) => e.preventDefault()}
        className="text-ink-800 shadow-lift backdrop:bg-ink-950/60 m-auto max-h-[calc(100dvh-2rem)] w-[min(100%-2rem,34rem)] overflow-y-auto rounded-3xl bg-white p-6 backdrop:backdrop-blur-sm sm:p-8"
      >
        <form onSubmit={submit} noValidate>
          <span className="bg-aqua-50 text-aqua-700 inline-flex size-11 items-center justify-center rounded-2xl">
            <FileText aria-hidden="true" className="size-5" />
          </span>
          <h2
            id="terms-update-title"
            className="font-display text-ink-950 mt-4 text-2xl font-semibold tracking-tight"
          >
            We&apos;ve updated our terms
          </h2>
          <p id="terms-update-intro" className="mt-2 text-sm leading-relaxed">
            Our Terms of Service and Privacy Policy changed on{" "}
            {legal.lastUpdated}. Please read what&apos;s new and agree before
            you continue.
          </p>

          <h3 className="text-ink-950 mt-5 text-sm font-semibold">
            What&apos;s changed
          </h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
            {legal.termsChanges.map((change) => (
              <li key={change}>{change}</li>
            ))}
          </ul>
          <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
            {/* New tabs, so this notice stays where it is. */}
            <Link href="/terms" target="_blank" className={link}>
              Read the Terms of Service
            </Link>
            <Link href="/privacy" target="_blank" className={link}>
              Read the Privacy Policy
            </Link>
          </p>

          <label className="border-ink-100 bg-sand mt-5 flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-sm leading-relaxed">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => {
                setAgreed(e.target.checked);
                if (e.target.checked) setError(null);
              }}
              aria-invalid={Boolean(error) || undefined}
              aria-describedby={error ? "terms-update-error" : undefined}
              className="accent-aqua-700 mt-0.5 size-[18px] shrink-0"
            />
            <span>
              I agree to the updated DentiVara Terms of Service and Privacy
              Policy.
            </span>
          </label>
          {error && (
            <p
              id="terms-update-error"
              role="alert"
              className="text-coral-700 mt-2 text-sm"
            >
              {error}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={busy}
              className={buttonClass(
                "primary",
                "min-h-11 px-5 py-2 text-[15px] disabled:opacity-70",
              )}
            >
              {busy && (
                <LoaderCircle
                  aria-hidden="true"
                  className="size-4 animate-spin"
                />
              )}
              Agree and continue
            </button>
            <button
              type="button"
              onClick={leave}
              disabled={busy}
              className="text-ink-700 hover:bg-ink-100 inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold disabled:opacity-70"
            >
              <LogOut aria-hidden="true" className="size-4" />
              Log out
            </button>
          </div>
          {!onProfile && (
            <p className="text-ink-600 mt-4 text-xs leading-relaxed">
              Don&apos;t agree? You can still{" "}
              <Link href="/profile" className={link}>
                download your data or delete your account
              </Link>{" "}
              on your Profile page.
            </p>
          )}
        </form>
      </dialog>
    </>
  );
}
