import { House } from "lucide-react";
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
      {/* Background: a faint dot grid fading out from the centre, and two soft brand glows. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgb(11_61_53/0.09)_1px,transparent_1.5px)] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)] bg-[size:22px_22px]"
      />
      <div
        aria-hidden="true"
        className="bg-aqua-300/30 pointer-events-none absolute -top-40 -left-40 size-[32rem] rounded-full blur-3xl"
      />
      <div
        aria-hidden="true"
        className="bg-coral-100/60 pointer-events-none absolute -right-40 -bottom-48 size-[32rem] rounded-full blur-3xl"
      />
      <header className="relative z-10 flex w-full items-center justify-between gap-4 px-5 py-3 sm:px-8 lg:px-12 short:py-1.5">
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
        className="relative flex flex-1 flex-col items-center justify-center px-4 py-4 short:py-1.5"
      >
        {children}
      </main>
      <p className="text-ink-600 relative mx-auto max-w-4xl px-6 pb-2 text-center text-xs leading-relaxed">
        {siteConfig.disclaimer}{" "}
        <Link
          href="/privacy"
          className="hover:text-ink-900 ml-2 font-semibold underline underline-offset-2"
        >
          Privacy Policy
        </Link>
        <Link
          href="/terms"
          className="hover:text-ink-900 ml-3 font-semibold underline underline-offset-2"
        >
          Terms of Service
        </Link>
      </p>
    </div>
  );
}
