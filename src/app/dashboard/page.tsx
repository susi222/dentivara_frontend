import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Notice } from "@/components/auth/notice";
import { DashboardProvider } from "@/components/dashboard/dashboard-data";
import { DashboardTiles } from "@/components/dashboard/dashboard-tiles";
import { DashboardOverview } from "@/components/dashboard/overview";
import { DashboardArt } from "@/components/illustrations/images";
import { AppHeader } from "@/components/layout/app-header";
import { PageHero } from "@/components/layout/page-hero";
import { requireUser } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Dashboard" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** The user's own overview: readiness, deadlines, applications and what to do next. */
export default function DashboardPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <>
      <AppHeader />
      <main id="main" className="bg-enamel flex-1">
        <DashboardProvider>
          <PageHero
            eyebrow={
              <Suspense fallback={<span className="invisible">Welcome</span>}>
                <WelcomeName />
              </Suspense>
            }
            headingFont="heading"
            title={
              // A longer title than other pages have, so it is smaller beside the picture.
              <span className="block max-sm:text-[1.65rem] sm:max-xl:text-[2rem]">
                Your dream of practicing dentistry in the U.S. is{" "}
                <span className="text-aqua-700">within reach</span>
              </span>
            }
            art={<DashboardArt className="w-full" />}
            tiles={<DashboardTiles />}
          >
            <p>Your readiness, deadlines and applications in one place.</p>
            <Link
              href="/schools"
              className="bg-aqua-700 hover:bg-ink-900 mt-3 inline-flex min-h-11 items-center gap-2 rounded-full px-6 text-sm whitespace-nowrap max-[359px]:px-4 font-semibold text-white"
            >
              Explore schools
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </PageHero>
          <div className="mx-auto w-full max-w-6xl space-y-5 px-5 pt-1 pb-8 sm:px-8">
            <Suspense>
              <AccountCreated searchParams={searchParams} />
            </Suspense>
            <DashboardOverview />
          </div>
        </DashboardProvider>
      </main>
    </>
  );
}

async function WelcomeName() {
  const user = await requireUser();
  return (
    <>
      Welcome, {user.name} <span aria-hidden="true">👋</span>
    </>
  );
}

/**
 * Shown once, right after sign-up (/dashboard?welcome=1), or after logging in to a closed
 * account cancelled its deletion (/dashboard?restored=1).
 */
async function AccountCreated({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  if (params.restored) {
    return (
      <Notice tone="success">
        Welcome back! Your account will no longer be deleted, and everything in
        it has been kept.
      </Notice>
    );
  }
  if (!params.welcome) return null;
  return (
    <Notice tone="success">
      Your account has been created. Welcome to DentiVara!
    </Notice>
  );
}
