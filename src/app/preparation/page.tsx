import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthGate } from "@/components/auth/auth-gate";
import { AppHeader } from "@/components/layout/app-header";
import { ProfileEditor } from "@/components/profile/profile-editor";

export const metadata: Metadata = { title: "My Requirements" };

/**
 * The signed-in user's preparation: board exams, TOEFL, credential evaluation, documents and
 * overall readiness. Personal details are on the Profile page. Every change saves automatically.
 */
export default function PreparationPage() {
  return (
    <>
      <AppHeader />
      <Suspense>
        <AuthGate />
      </Suspense>
      <main id="main" className="bg-enamel bg-page-wash flex-1">
        <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
          <ProfileEditor view="preparation" />
        </div>
      </main>
    </>
  );
}
