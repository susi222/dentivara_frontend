import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthGate } from "@/components/auth/auth-gate";
import { PrepArt } from "@/components/illustrations/images";
import { InterviewChecklist } from "@/components/interview-prep/interview-checklist";
import { AppHeader } from "@/components/layout/app-header";
import { PageHero } from "@/components/layout/page-hero";

export const metadata: Metadata = { title: "Interview Prep" };

/**
 * Interview prep: interview and bench test readiness checklists, and short facts about Kira,
 * Casper and written tests.
 * (The guides and practice tool will come back with the paid plan.)
 */
export default function InterviewPrepPage() {
  return (
    <>
      <AppHeader />
      <Suspense>
        <AuthGate />
      </Suspense>
      <main id="main" className="bg-enamel flex-1">
        <PageHero title="Interview Prep" art={<PrepArt className="w-full" />}>
          Track how ready you are for the interview and the bench test, and see
          what Kira, Casper and written tests involve.
        </PageHero>
        <div className="mx-auto w-full max-w-6xl px-5 pt-2 pb-10 sm:px-8">
          <InterviewChecklist />
        </div>
      </main>
    </>
  );
}
