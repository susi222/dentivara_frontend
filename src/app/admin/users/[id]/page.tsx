import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminGate } from "@/components/admin/admin-gate";
import { AdminUserDetailView } from "@/components/admin/admin-user-detail";
import { AdminHeader } from "@/components/admin/admin-header";

export const metadata: Metadata = { title: "Admin: user" };

type Params = Promise<{ id: string }>;

/** Admins and super admins: one user's profile, readiness and applications. */
export default function AdminUserPage({ params }: { params: Params }) {
  return (
    <>
      <AdminHeader />
      <main id="main" className="bg-enamel bg-page-wash flex-1">
        <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
          {/* The user and the id come from the request, so they are read inside Suspense. */}
          <Suspense
            fallback={
              <div className="border-ink-100 h-96 animate-pulse rounded-3xl border bg-white" />
            }
          >
            <UserForId params={params} />
          </Suspense>
        </div>
      </main>
    </>
  );
}

async function UserForId({ params }: { params: Params }) {
  const { id } = await params;
  return (
    <AdminGate>
      {(viewer) => (
        <AdminUserDetailView
          id={id}
          superAdmin={viewer.role === "super_admin"}
        />
      )}
    </AdminGate>
  );
}
