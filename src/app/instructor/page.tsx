import { GraduationCap, Sparkles, Stethoscope } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PrepArt } from "@/components/illustrations/images";
import { Logo } from "@/components/layout/logo";
import { PageHero, Welcome } from "@/components/layout/page-hero";
import { ProfileMenu } from "@/components/layout/profile-menu";
import { homeFor, isInstructorRole, ROLE_LABELS } from "@/lib/admin/types";
import { requireUser } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Instructor home" };

/**
 * Home of doctor instructors and general instructors. A super admin gives these roles with the
 * Role dropdown; their own tools are added here later. Everyone else is sent to their own home.
 */
export default function InstructorPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-page-wash min-h-screen" aria-hidden="true" />
      }
    >
      <InstructorHome />
    </Suspense>
  );
}

async function InstructorHome() {
  const user = await requireUser();
  if (!isInstructorRole(user.role)) redirect(homeFor(user.role));
  const doctor = user.role === "doctor_instructor";
  const roleName = doctor
    ? ROLE_LABELS.doctor_instructor
    : ROLE_LABELS.general_instructor;
  const Icon = doctor ? Stethoscope : GraduationCap;

  return (
    <>
      <header className="border-ink-100 sticky top-0 z-30 border-b bg-white/90 backdrop-blur">
        <div className="mx-auto flex min-h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 py-2.5 sm:px-8">
          <Logo />
          <ProfileMenu name={user.name} email={user.email} />
        </div>
      </header>
      <main id="main" className="bg-enamel flex-1">
        <PageHero
          eyebrow={<Welcome />}
          title={`${roleName} home`}
          art={<PrepArt className="w-full" />}
        >
          <p>
            You&apos;re signed in as a {roleName.toLowerCase()} on DentiVara.
          </p>
        </PageHero>
        <div className="mx-auto w-full max-w-6xl px-5 pt-2 pb-10 sm:px-8">
          <section
            aria-labelledby="coming-soon"
            className="border-ink-100 flex flex-wrap items-start gap-4 rounded-3xl border bg-white p-6 shadow-[0_16px_40px_-24px_rgb(11_53_80/0.5)]"
          >
            <span
              aria-hidden="true"
              className="bg-aqua-50 text-aqua-700 flex size-12 shrink-0 items-center justify-center rounded-2xl"
            >
              <Icon className="size-6" />
            </span>
            <div className="min-w-0 flex-1">
              <h2
                id="coming-soon"
                className="text-ink-950 flex flex-wrap items-center gap-2 text-lg font-semibold"
              >
                Your {roleName.toLowerCase()} tools are coming soon
                <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-700">
                  <Sparkles aria-hidden="true" className="size-3" />
                  Coming soon
                </span>
              </h2>
              <p className="text-ink-600 mt-1 text-sm leading-relaxed">
                We&apos;re building the pages you&apos;ll use as a{" "}
                {roleName.toLowerCase()}. They will appear here as soon as
                they&apos;re ready. If you think your role is wrong, please
                contact the DentiVara team.
              </p>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
