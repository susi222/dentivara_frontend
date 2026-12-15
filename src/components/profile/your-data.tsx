"use client";

import {
  Database,
  Download,
  LoaderCircle,
  LockKeyhole,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent, type MouseEvent } from "react";
import { legal } from "@/content/legal";
import { redirectToLogin } from "@/lib/auth/client";
import { load } from "@/lib/load";

/** Removes everything DentiVara keeps in this browser (keys start with "dentivara:"). */
function clearDeviceStorage() {
  for (const storage of [localStorage, sessionStorage]) {
    try {
      Object.keys(storage)
        .filter((key) => key.startsWith("dentivara:"))
        .forEach((key) => storage.removeItem(key));
    } catch {
      // Storage unavailable (private mode): nothing was kept.
    }
  }
}

/** Saves a downloaded response as a file, under the name the backend gave it. */
async function saveAsFile(res: Response) {
  const name = /filename="?([^";]+)"?/.exec(
    res.headers.get("content-disposition") ?? "",
  )?.[1];
  const url = URL.createObjectURL(await res.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = name ?? "dentivara-my-data.json";
  link.click();
  // Some browsers start reading the file a moment after the click.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/**
 * On the Profile page: download everything DentiVara stores about you, or delete your account
 * (after confirming your password). Deleting closes the account and signs you out at once; the
 * profile, saved schools, applications and interview prep are deleted for good
 * legal.deletionGraceDays later, unless you log in again before then.
 */
export function YourData() {
  const [deleting, setDeleting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  /** Fetched here instead of by the browser, so a busy server is tried again (lib/load.ts). */
  async function download(event: MouseEvent) {
    event.preventDefault();
    if (downloading) return;
    setDownloading(true);
    setDownloadError(null);
    try {
      const res = await load("/api/account/export", { cache: "no-store" });
      if (res.status === 401) {
        redirectToLogin();
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      await saveAsFile(res);
    } catch {
      setDownloadError(
        navigator.onLine
          ? "We couldn't prepare your download. The server is busy right now. Please wait a few seconds and try again."
          : "You seem to be offline. Check your internet connection and try again.",
      );
    }
    setDownloading(false);
  }

  async function remove(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = String(
      new FormData(event.currentTarget).get("password") ?? "",
    );
    if (!password) {
      setError("Enter your password.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        const { deleteOn }: { deleteOn?: string } = await res
          .json()
          .catch(() => ({}));
        // Nothing of the account stays on this device either (the "Get started" guide
        // remembers the email it was hidden for).
        clearDeviceStorage();
        // A full page load, so nothing of the closed account stays in memory.
        const day = deleteOn?.slice(0, 10) ?? "1";
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign(`/login?deleted=${day}`);
        return;
      }
      if (res.status === 401) {
        redirectToLogin();
        return;
      }
      const data: { error?: string; errors?: { password?: string[] } } =
        await res.json().catch(() => ({}));
      setError(
        data.errors?.password?.[0] ??
          data.error ??
          "Something went wrong. Please try again.",
      );
    } catch {
      setError(
        "We couldn't reach the server. Check your connection and try again.",
      );
    }
    setBusy(false);
  }

  return (
    <section
      aria-labelledby="your-data-title"
      className="border-ink-100 shadow-soft rounded-2xl border bg-white p-5 sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="bg-aqua-50 text-aqua-700 flex size-10 shrink-0 items-center justify-center rounded-xl">
          <Database aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2
            id="your-data-title"
            className="text-ink-950 text-lg font-semibold tracking-tight"
          >
            Your data
          </h2>
          <p className="text-ink-600 mt-0.5 text-sm leading-relaxed">
            Download a copy of everything DentiVara stores about you, or delete
            your account. Our{" "}
            <Link
              href="/privacy"
              className="text-aqua-700 py-1.5 font-semibold underline underline-offset-2"
            >
              Privacy Policy
            </Link>{" "}
            explains what we keep and why.
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <a
          href="/api/account/export"
          download
          onClick={download}
          aria-busy={downloading}
          className="border-ink-200 text-ink-900 hover:border-aqua-600 inline-flex min-h-10 items-center gap-1.5 rounded-full border bg-white px-4 text-sm font-semibold"
        >
          {downloading ? (
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
          ) : (
            <Download aria-hidden="true" className="size-4" />
          )}
          Download my data
        </a>
        {!deleting && (
          <button
            type="button"
            onClick={() => setDeleting(true)}
            className="border-coral-500/40 text-coral-700 hover:bg-coral-100 inline-flex min-h-10 items-center gap-1.5 rounded-full border bg-white px-4 text-sm font-semibold"
          >
            <Trash2 aria-hidden="true" className="size-4" />
            Delete my account
          </button>
        )}
      </div>

      {downloadError && (
        <p role="alert" className="text-coral-700 mt-3 text-sm font-medium">
          {downloadError}
        </p>
      )}

      {deleting && (
        <form
          onSubmit={remove}
          noValidate
          aria-labelledby="delete-account-title"
          className="border-coral-500/30 bg-coral-100/40 mt-4 rounded-xl border p-4"
        >
          <h3
            id="delete-account-title"
            className="text-coral-700 font-semibold"
          >
            Delete your account?
          </h3>
          <p className="text-ink-700 mt-1 text-sm">
            You are signed out and your account is closed straight away. Your
            profile, requirements, saved schools, applications and interview
            prep are deleted for good after {legal.deletionGraceDays} days.
            Changed your mind? Log in again before then to keep everything.
          </p>
          <label
            htmlFor="delete-password"
            className="text-ink-900 mt-3 block text-sm font-semibold"
          >
            Enter your password to confirm
          </label>
          <div className="relative mt-1.5">
            <LockKeyhole
              aria-hidden="true"
              className="text-ink-400 pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
            />
            <input
              id="delete-password"
              name="password"
              type="password"
              autoComplete="current-password"
              aria-invalid={Boolean(error) || undefined}
              aria-describedby={error ? "delete-password-error" : undefined}
              className="border-ink-200 focus:border-aqua-600 min-h-11 w-full max-w-sm rounded-xl border bg-white pr-3 pl-9 text-[15px]"
            />
          </div>
          {error && (
            <p
              id="delete-password-error"
              role="alert"
              className="text-coral-700 mt-1.5 text-sm"
            >
              {error}
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={busy}
              className="bg-coral-700 inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
            >
              <Trash2 aria-hidden="true" className="size-4" />
              {busy ? "Deleting…" : "Yes, delete my account"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setDeleting(false);
                setError(null);
              }}
              className="text-ink-700 hover:text-ink-950 inline-flex min-h-10 items-center rounded-full px-4 text-sm font-semibold"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
