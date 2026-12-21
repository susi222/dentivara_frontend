import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthGate } from "@/components/auth/auth-gate";
import { AppHeader } from "@/components/layout/app-header";
import { PlanOverview } from "@/components/plans/plan-overview";

export const metadata: Metadata = { title: "My plan" };

/** The signed-in user's plan, its dates, the plans they can move to, and what they bought. */
export default function PlanPage() {
  return (
    <>
      <AppHeader />
      <Suspense>
        <AuthGate />
      </Suspense>
      <main id="main" className="bg-enamel bg-page-wash flex-1">
        <div className="mx-auto w-full max-w-6xl px-5 py-6 sm:px-8 sm:py-7">
          <h1 className="font-display text-ink-950 mb-5 text-3xl font-medium sm:text-4xl">
            My plan
          </h1>
          <PlanOverview />
        </div>
      </main>
    </>
  );
}
