import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { AuthGate } from "@/components/auth/auth-gate";
import { PrepPageArt } from "@/components/illustrations/images";
import { AppHeader } from "@/components/layout/app-header";
import { PREP_PAGES, prepHref, type PrepPageSlug } from "./prep-pages";

/**
 * The frame of every interview prep page: a link back to the overview, the page's title and
 * intro, its content, and links to the previous and next pages.
 */
export function PrepPage({
  slug,
  intro,
  children,
}: {
  slug: PrepPageSlug;
  intro: ReactNode;
  children: ReactNode;
}) {
  const index = PREP_PAGES.findIndex((p) => p.slug === slug);
  const page = PREP_PAGES[index];
  const previous = PREP_PAGES[index - 1];
  const next = PREP_PAGES[index + 1];

  return (
    <>
      <AppHeader />
      <Suspense>
        <AuthGate />
      </Suspense>
      <main id="main" className="bg-enamel bg-page-wash flex-1">
        <div className="mx-auto w-full max-w-3xl space-y-6 px-5 py-8 sm:px-8 sm:py-10">
          <div>
            <Link
              href="/interview-prep"
              className="text-aqua-700 hover:text-ink-900 inline-flex items-center gap-1.5 text-sm font-semibold"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              Interview Prep
            </Link>
            <div className="mt-3 flex items-center gap-4 sm:gap-6">
              <div className="min-w-0 flex-1">
                <h1 className="font-display text-ink-950 text-3xl leading-tight font-semibold tracking-tight sm:text-[2.6rem]">
                  {page.title}
                </h1>
                <p className="text-ink-700 mt-2 leading-relaxed">{intro}</p>
              </div>
              <div className="relative shrink-0">
                <div
                  aria-hidden="true"
                  className="absolute inset-[8%] rounded-full bg-white/80 blur-xl"
                />
                <PrepPageArt
                  slug={slug}
                  className="relative w-32 drop-shadow-[0_14px_22px_rgba(11,61,53,0.25)] sm:w-52"
                />
              </div>
            </div>
          </div>

          {children}

          <nav
            aria-label="Interview Prep pages"
            className="border-ink-100 grid gap-3 border-t pt-6 sm:grid-cols-2"
          >
            {previous ? (
              <PageLink
                slug={previous.slug}
                title={previous.title}
                direction="previous"
              />
            ) : (
              <span />
            )}
            {next && (
              <PageLink slug={next.slug} title={next.title} direction="next" />
            )}
          </nav>
        </div>
      </main>
    </>
  );
}

function PageLink({
  slug,
  title,
  direction,
}: {
  slug: PrepPageSlug;
  title: string;
  direction: "previous" | "next";
}) {
  const isNext = direction === "next";
  return (
    <Link
      href={prepHref(slug)}
      className={`border-ink-100 hover:border-aqua-300 flex items-center gap-3 rounded-xl border bg-white px-4 py-3 ${
        isNext ? "sm:col-start-2 sm:justify-end sm:text-right" : ""
      }`}
    >
      {!isNext && (
        <ArrowLeft
          aria-hidden="true"
          className="text-aqua-700 size-4 shrink-0"
        />
      )}
      <span className="min-w-0">
        <span className="text-ink-600 block text-xs font-semibold">
          {isNext ? "Next" : "Previous"}
        </span>
        <span className="text-ink-950 block font-semibold">{title}</span>
      </span>
      {isNext && (
        <ArrowRight
          aria-hidden="true"
          className="text-aqua-700 size-4 shrink-0"
        />
      )}
    </Link>
  );
}
