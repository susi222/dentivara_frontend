import type { Metadata } from "next";
import { Suspense } from "react";
import { ActivityLog } from "@/components/admin/activity-log";
import { AdminGate } from "@/components/admin/admin-gate";
import { AdminHeader } from "@/components/admin/admin-header";

export const metadata: Metadata = { title: "Admin: activity" };

/** Super admins: the log of account events and what admins did. */
export default function ActivityPage() {
  return (
    <>
      <AdminHeader />
      <main id="main" className="bg-enamel bg-page-wash flex-1">
        <div className="mx-auto w-full max-w-5xl space-y-6 px-5 py-8 sm:px-8 sm:py-10">
          <div>
            <h1 className="font-display text-ink-950 text-3xl font-semibold tracking-tight sm:text-[2.6rem]">
              Activity
            </h1>
            <p className="text-ink-700 mt-2 max-w-2xl">
              Applicants&apos; sign-ups, sign-ins, sign-outs, failed sign-ins
              and password changes, and everything admins do: sign-ins, the
              profiles they open, account changes (suspend, reactivate, delete,
              password resets), admin changes and downloads. Entries can&apos;t
              be edited or deleted.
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
                  <ActivityLog />
                ) : (
                  <p className="border-ink-100 text-ink-700 rounded-2xl border bg-white p-6">
                    Only super admins can see the activity log.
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
