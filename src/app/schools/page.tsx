import { BookOpen, GraduationCap, Layers, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthGate } from "@/components/auth/auth-gate";
import { SchoolsArt } from "@/components/illustrations/images";
import { AppHeader } from "@/components/layout/app-header";
import { PageHero } from "@/components/layout/page-hero";
import {
  SchoolBrowser,
  SchoolGridSkeleton,
} from "@/components/schools/school-browser";
import { SchoolCount } from "@/components/schools/school-count";
import { StatTiles } from "@/components/ui/stat-tiles";

export const metadata: Metadata = { title: "Dental Schools" };

/** Every school, with search and filters. */
export default function SchoolsPage() {
  return (
    <>
      <AppHeader />
      <Suspense>
        <AuthGate />
      </Suspense>
      <main id="main" className="bg-enamel flex-1">
        <PageHero
          title="Dental Schools"
          art={<SchoolsArt className="w-full" />}
          tiles={
            <StatTiles
              label="DentiVara at a glance"
              items={[
                {
                  icon: GraduationCap,
                  value: <SchoolCount />,
                  label: "Schools",
                },
                {
                  icon: BookOpen,
                  value: 2,
                  label: "Programs",
                  note: "DDS and DMD",
                },
                {
                  icon: Layers,
                  value: 4,
                  label: "Tools",
                  note: "Save, compare, apply, prepare",
                },
                {
                  icon: Sparkles,
                  label: "All-in-one",
                  note: "Plan · Prepare · Apply",
                },
              ]}
            />
          }
        >
          Explore U.S. DDS and DMD programs, including advanced standing
          programs for internationally trained dentists. Select a school to see
          tuition, deadlines and admission requirements.
        </PageHero>
        <div className="mx-auto w-full max-w-6xl px-5 pt-2 pb-8 sm:px-8">
          <Suspense fallback={<SchoolGridSkeleton />}>
            <SchoolBrowser />
          </Suspense>
        </div>
      </main>
    </>
  );
}
