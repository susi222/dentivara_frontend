import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthGate } from "@/components/auth/auth-gate";
import { AppHeader } from "@/components/layout/app-header";
import {
  SchoolDetails,
  SchoolDetailsSkeleton,
} from "@/components/schools/school-details";

export const metadata: Metadata = { title: "School details" };

/** Details for one dental school; the data is loaded from GET /api/schools/:slug. */
export default function SchoolPage() {
  return (
    <>
      <AppHeader />
      <Suspense>
        <AuthGate />
      </Suspense>
      {/* SchoolDetails lays out its own full-width banner and centred column. */}
      <main id="main" className="bg-enamel flex-1">
        <Suspense fallback={<SchoolDetailsSkeleton />}>
          <SchoolDetails />
        </Suspense>
      </main>
    </>
  );
}
