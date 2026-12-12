import { House, ShieldCheck } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/layout/logo";
import { siteConfig } from "@/content/site";

/**
 * Login and sign-up: the form centred on the page, on every screen size. Kept tight so the
 * sign-up form fits on a laptop screen without scrolling.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-sand relative flex flex-1 flex-col overflow-hidden">
      <div
        aria-hidden="true"
        className="from-aqua-100 to-coral-100 pointer-events-none absolute top-1/2 left-1/2 size-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br via-white opacity-70 blur-3xl"
      />
      <header className="relative z-10 flex w-full items-center justify-between gap-4 px-5 py-2 sm:px-8 lg:absolute lg:inset-x-0 lg:top-0 lg:px-12">
        <Logo />
        {/* Signed-out visitors (e.g. right after logging out) can return to the home page. */}
        <Link
          href="/"
          className="text-ink-700 hover:bg-ink-100 hover:text-ink-900 inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold"
        >
          <House aria-hidden="true" className="size-4" />
          Back to home
        </Link>
      </header>
      <main
        id="main"
        className="relative flex flex-1 flex-col items-center justify-center px-4 pt-1 pb-2 lg:pt-2"
      >
        {children}
      </main>
      <div className="text-ink-600 relative mx-auto max-w-4xl px-6 pb-2 text-center text-xs leading-relaxed">
        <p>{siteConfig.disclaimer}</p>
        <p className="mt-1.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck
              aria-hidden="true"
              className="text-aqua-700 size-3.5"
            />
            Your password is never stored in plain text.
          </span>
          <Link
            href="/privacy"
            className="hover:text-ink-900 font-semibold underline underline-offset-2"
          >
            Privacy Policy
          </Link>
          <Link
            href="/terms"
            className="hover:text-ink-900 font-semibold underline underline-offset-2"
          >
            Terms of Service
          </Link>
        </p>
      </div>
    </div>
  );
}
