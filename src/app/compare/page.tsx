import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthGate } from "@/components/auth/auth-gate";
import { CompareArt } from "@/components/illustrations/images";
import { AppHeader } from "@/components/layout/app-header";
import { PageHero } from "@/components/layout/page-hero";
import { SchoolComparison } from "@/components/schools/school-comparison";

export const metadata: Metadata = { title: "Compare dental schools" };

/** Side-by-side comparison of two schools; ?a=<slug>&b=<slug> preselects them. */
export default function ComparePage() {
  return (
    <>
      <AppHeader />
      <Suspense>
        <AuthGate />
      </Suspense>
      <main id="main" className="bg-enamel flex-1">
        <PageHero
          title="Compare dental schools"
          art={<CompareArt className="w-full" />}
        >
          Select two schools to see their programs, tuition, deadlines,
          requirements and international dentist pathways side by side.
        </PageHero>
        <div className="mx-auto w-full max-w-6xl px-5 pt-2 pb-10 sm:px-8">
          <Suspense
            fallback={
              <div className="border-ink-100 h-40 animate-pulse rounded-3xl border bg-white" />
            }
          >
            <SchoolComparison />
          </Suspense>
        </div>
      </main>
    </>
  );
}
