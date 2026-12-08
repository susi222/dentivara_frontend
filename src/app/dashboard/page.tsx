import { BookOpen, GraduationCap, Layers, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Notice } from "@/components/auth/notice";
import { GetStarted } from "@/components/dashboard/get-started";
import { SchoolsArt } from "@/components/illustrations/images";
import { AppHeader } from "@/components/layout/app-header";
import { PageHero } from "@/components/layout/page-hero";
import {
  SchoolBrowser,
  SchoolGridSkeleton,
} from "@/components/schools/school-browser";
import { SchoolCount } from "@/components/schools/school-count";
import { StatTiles } from "@/components/ui/stat-tiles";
import { requireUser } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Dental Schools Dashboard" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function DashboardPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <>
      <AppHeader />
      <main id="main" className="bg-enamel flex-1">
        <PageHero
          eyebrow={
            <Suspense fallback={<span className="invisible">Welcome</span>}>
              <WelcomeName />
            </Suspense>
          }
          title="Dental Schools Dashboard"
          art={<SchoolsArt className="w-full" />}
          tiles={
            <StatTiles
              label="DentiVara at a glance"
              items={[
                {
                  icon: GraduationCap,
                  value: <SchoolCount />,
                  label: "Schools",
                },
                {
                  icon: BookOpen,
                  value: 2,
                  label: "Programs",
                  note: "DDS and DMD",
                },
                {
                  icon: Layers,
                  value: 4,
                  label: "Tools",
                  note: "Save, compare, apply, prepare",
                },
                {
                  icon: Sparkles,
                  label: "All-in-one",
                  note: "Plan · Prepare · Apply",
                },
              ]}
            />
          }
        >
          Explore U.S. DDS and DMD programs, including advanced standing
          programs for internationally trained dentists. Select a school to see
          tuition, deadlines and admission requirements.
        </PageHero>
        <div className="mx-auto w-full max-w-6xl space-y-6 px-5 pt-2 pb-8 sm:px-8">
          <Suspense>
            <AccountCreated searchParams={searchParams} />
          </Suspense>
          <GetStarted />
          <Suspense fallback={<SchoolGridSkeleton />}>
            <SchoolBrowser />
          </Suspense>
        </div>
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
