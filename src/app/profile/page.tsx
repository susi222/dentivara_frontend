import type { Metadata } from "next";
import { Suspense } from "react";
import { ChangePasswordForm } from "@/components/admin/change-password-form";
import { AuthGate } from "@/components/auth/auth-gate";
import { AppHeader } from "@/components/layout/app-header";
import { ProfileEditor } from "@/components/profile/profile-editor";

export const metadata: Metadata = { title: "Your profile" };

/**
 * The signed-in user's personal details (exams, documents and readiness are on /preparation). The editor
 * renders the page heading (the user's name) and saves every change automatically.
 */
export default function ProfilePage() {
  return (
    <>
      <AppHeader />
      <Suspense>
        <AuthGate />
      </Suspense>
      <main id="main" className="bg-enamel bg-page-wash flex-1">
        <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
          {/* One column: the header and every card share the same width. */}
          <div className="mx-auto max-w-4xl space-y-6">
            <ProfileEditor />
            <ChangePasswordForm />
          </div>
        </div>
      </main>
    </>
  );
}
