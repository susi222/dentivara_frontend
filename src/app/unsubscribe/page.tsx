import { House } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { UnsubscribePage } from "@/components/emails/unsubscribe-page";
import { Logo } from "@/components/layout/logo";

export const metadata: Metadata = {
  title: "Unsubscribe",
  robots: { index: false, follow: false },
};

/** Where the unsubscribe link in a tips email leads. Works without signing in. */
export default function Page() {
  return (
    <>
      <header className="border-ink-100 border-b bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <Logo />
          <Link
            href="/"
            className="text-ink-700 hover:bg-ink-100 hover:text-ink-900 inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold"
          >
            <House aria-hidden="true" className="size-4" />
            Back to home
          </Link>
        </div>
      </header>
      <main id="main" className="bg-sand flex-1 px-5 py-10 sm:px-8 sm:py-16">
        <Suspense>
          <UnsubscribePage />
        </Suspense>
      </main>
    </>
  );
}
