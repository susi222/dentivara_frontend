import { ArrowRight, House } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CompareEmptyArt } from "@/components/illustrations/hero-art";
import { Logo } from "@/components/layout/logo";
import { buttonClass } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

/** Any address that doesn't exist: the brand look, with a way back. */
export default function NotFound() {
  return (
    <main
      id="main"
      className="bg-enamel bg-page-wash flex flex-1 flex-col items-center px-5 py-8"
    >
      <div className="w-full max-w-5xl">
        <Logo />
      </div>
      <div className="my-auto w-full max-w-lg py-10 text-center">
        <CompareEmptyArt className="mx-auto w-full max-w-xs" />
        <p className="text-aqua-700 mt-4 text-sm font-semibold tracking-[0.14em] uppercase">
          Error 404
        </p>
        <h1 className="font-display text-ink-950 mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">
          Page not found
        </h1>
        <p className="text-ink-700 mt-3">
          This page could not be found. It may have moved, or the address may be
          mistyped.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard"
            className={buttonClass("primary", "min-h-11 px-5 py-2 text-[15px]")}
          >
            Go to your dashboard
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
          <Link
            href="/"
            className={buttonClass(
              "secondary",
              "min-h-11 px-5 py-2 text-[15px]",
            )}
          >
            <House aria-hidden="true" className="size-4" />
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
