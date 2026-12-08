import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthGate } from "@/components/auth/auth-gate";
import { SavedArt } from "@/components/illustrations/images";
import { AppHeader } from "@/components/layout/app-header";
import { PageHero } from "@/components/layout/page-hero";
import { SavedList } from "@/components/schools/saved-list";
import { SavedTiles } from "@/components/schools/saved-tiles";

export const metadata: Metadata = { title: "Saved schools" };

/** The signed-in user's saved schools. */
export default function SavedPage() {
  return (
    <>
      <AppHeader />
      <Suspense>
        <AuthGate />
      </Suspense>
      <main id="main" className="bg-enamel flex-1">
        <PageHero
          title="Saved schools"
          art={<SavedArt className="w-full" />}
          tiles={<SavedTiles />}
        >
          The schools you&apos;re interested in, all in one place. Save or
          remove a school with the Save button on its card or details page.
        </PageHero>
        <div className="mx-auto w-full max-w-6xl px-5 pt-2 pb-10 sm:px-8">
          <SavedList />
        </div>
      </main>
    </>
  );
}
