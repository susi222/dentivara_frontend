import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminGate } from "@/components/admin/admin-gate";
import { AdminHeader } from "@/components/admin/admin-header";
import { AdminOverview } from "@/components/admin/admin-overview";

export const metadata: Metadata = { title: "Admin: overview" };

/** Super admins: applicants, plans and single services at a glance (counts only). */
export default function OverviewPage() {
  return (
    <>
      <AdminHeader />
      <main id="main" className="bg-enamel bg-page-wash flex-1">
        <div className="mx-auto w-full max-w-6xl space-y-6 px-5 py-8 sm:px-8 sm:py-10">
          <div>
            <h1 className="font-display text-ink-950 text-3xl font-semibold tracking-tight sm:text-[2.6rem]">
              Overview
            </h1>
            <p className="text-ink-700 mt-2 max-w-2xl">
              Applicants, plans and single services at a glance.
            </p>
          </div>
          <Suspense
            fallback={
              <div className="border-ink-100 h-72 animate-pulse rounded-3xl border bg-white" />
            }
          >
            <AdminGate>
              {(viewer) =>
                viewer.role === "super_admin" ? (
                  <AdminOverview />
                ) : (
                  <p className="border-ink-100 text-ink-700 rounded-2xl border bg-white p-6">
                    Only super admins can see the overview.
                  </p>
                )
              }
            </AdminGate>
          </Suspense>
        </div>
      </main>
    </>
  );
}
