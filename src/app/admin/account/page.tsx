import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminGate } from "@/components/admin/admin-gate";
import { AdminHeader } from "@/components/admin/admin-header";
import { ChangePasswordForm } from "@/components/admin/change-password-form";
import { ROLE_LABELS } from "@/lib/admin/types";

export const metadata: Metadata = { title: "Admin: my account" };

/** Admins and super admins: their own account and password. */
export default function AdminAccountPage() {
  return (
    <>
      <AdminHeader />
      <main id="main" className="bg-enamel bg-page-wash flex-1">
        <div className="mx-auto w-full max-w-6xl space-y-6 px-5 py-8 sm:px-8 sm:py-10">
          <h1 className="font-display text-ink-950 text-3xl font-semibold tracking-tight sm:text-[2.6rem]">
            My account
          </h1>
          <Suspense
            fallback={
              <div className="border-ink-100 h-72 max-w-2xl animate-pulse rounded-2xl border bg-white" />
            }
          >
            <AdminGate>
              {(viewer) => (
                <>
                  <p className="text-ink-700">
                    You&apos;re signed in as{" "}
                    <span className="text-ink-950 font-semibold">
                      {ROLE_LABELS[viewer.role]}
                    </span>
                    . Admin sessions last 8 hours.
                  </p>
                  <div className="max-w-2xl">
                    <ChangePasswordForm />
                  </div>
                </>
              )}
            </AdminGate>
          </Suspense>
        </div>
      </main>
    </>
  );
}
