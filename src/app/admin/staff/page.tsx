import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminGate } from "@/components/admin/admin-gate";
import { AdminHeader } from "@/components/admin/admin-header";
import { StaffManager } from "@/components/admin/staff-manager";

export const metadata: Metadata = { title: "Admin: admins" };

/** Super admins: add and remove admin accounts. */
export default function StaffPage() {
  return (
    <>
      <AdminHeader />
      <main id="main" className="bg-enamel bg-page-wash flex-1">
        <div className="mx-auto w-full max-w-6xl space-y-6 px-5 py-8 sm:px-8 sm:py-10">
          <div>
            <h1 className="font-display text-ink-950 text-3xl font-semibold tracking-tight sm:text-[2.6rem]">
              Admins
            </h1>
            <p className="text-ink-700 mt-2 max-w-2xl">
              Add admin accounts for your team, or remove them. Admin accounts
              are separate from applicant accounts and sign in on the admin
              login.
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
                  <StaffManager viewerId={viewer.id} />
                ) : (
                  <p className="border-ink-100 text-ink-700 rounded-2xl border bg-white p-6">
                    Only super admins can add or remove admins.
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
