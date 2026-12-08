import type { Metadata } from "next";
import { Suspense } from "react";
import { ApplicationList } from "@/components/applications/application-list";
import { AuthGate } from "@/components/auth/auth-gate";
import { ApplicationsArt } from "@/components/illustrations/images";
import { AppHeader } from "@/components/layout/app-header";
import { PageHero } from "@/components/layout/page-hero";

export const metadata: Metadata = { title: "Apply & Track" };

/** Schools the user is applying to, with each school's steps and readiness status. */
export default function ApplicationsPage() {
  return (
    <>
      <AppHeader />
      <Suspense>
        <AuthGate />
      </Suspense>
      <main id="main" className="bg-enamel flex-1">
        <PageHero
          title="Apply & Track"
          art={<ApplicationsArt className="w-full" />}
        >
          Tick off each step as you go. Each school&apos;s readiness combines
          your requirements, checked against that school&apos;s requirements,
          with your progress on its application. It shows the steps you&apos;ve
          completed, not your chance of admission.
        </PageHero>
        <div className="mx-auto w-full max-w-6xl px-5 pt-2 pb-10 sm:px-8">
          <ApplicationList />
        </div>
      </main>
    </>
  );
}
