import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminGate } from "@/components/admin/admin-gate";
import { AdminUserList } from "@/components/admin/admin-user-list";
import { ProfileArt } from "@/components/illustrations/images";
import { AdminHeader } from "@/components/admin/admin-header";
import { PageHero, Welcome } from "@/components/layout/page-hero";

export const metadata: Metadata = { title: "Admin: users" };

/** Admins and super admins: every user and the details from their profile. */
export default function AdminPage() {
  return (
    <>
      <AdminHeader />
      <main id="main" className="bg-enamel flex-1">
        <Suspense
          fallback={<div className="bg-page-wash h-64" aria-hidden="true" />}
        >
          <AdminGate>
            {(viewer) => (
              <>
                <PageHero
                  eyebrow={<Welcome />}
                  title="Users"
                  art={<ProfileArt className="w-full" />}
                >
                  Everyone who has signed up (applicants and instructors), with
                  the details from their profile. Open a user to see their full
                  profile and the schools they&apos;re applying to.
                </PageHero>
                <div className="mx-auto w-full max-w-6xl px-5 pt-2 pb-10 sm:px-8">
                  <AdminUserList superAdmin={viewer.role === "super_admin"} />
                </div>
              </>
            )}
          </AdminGate>
        </Suspense>
      </main>
    </>
  );
}
