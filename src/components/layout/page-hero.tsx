import { Suspense, type ReactNode } from "react";
import { getCurrentUser } from "@/lib/auth/session";

/**
 * The top of a signed-in page: a soft mint gradient band with a welcome line, a serif title and
 * the intro on the left, an illustration on the right, and optional stat tiles underneath.
 */
export function PageHero({
  eyebrow,
  title,
  children,
  art,
  tiles,
  headingFont = "display",
}: {
  /** A short line above the title. Defaults to "Welcome, {name} 👋". */
  eyebrow?: ReactNode;
  title: ReactNode;
  /** The intro under the title. */
  children: ReactNode;
  art: ReactNode;
  /** A row of stat tiles under the title (StatTiles). */
  tiles?: ReactNode;
  /** "heading": the bold sans-serif used on the dashboard instead of the serif. */
  headingFont?: "display" | "heading";
}) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#dff1fc] via-[#f1f7fa] to-[#e6eff4]">
      {/* Soft colour blobs and waves behind the content */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-[10%] size-96 rounded-full bg-[#bdd9eb]/60 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 left-[20%] size-96 rounded-full bg-[#d9f1f6]/80 blur-3xl"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 200"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 w-full"
      >
        <path
          d="M0,120 C220,60 420,170 640,110 C860,50 1000,140 1200,90 L1200,200 L0,200 Z"
          fill="#ffffff"
          fillOpacity="0.35"
        />
        <path
          d="M0,150 C260,110 460,190 700,150 C900,120 1040,170 1200,140"
          stroke="#ffffff"
          strokeOpacity="0.7"
          strokeWidth="1.5"
          fill="none"
        />
      </svg>
      <div
        aria-hidden="true"
        className="to-enamel pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent"
      />

      <div className="relative mx-auto w-full max-w-6xl px-5 pt-5 pb-4 sm:px-8 md:pt-6">
        <div className="grid grid-cols-[minmax(0,1fr)_7.5rem] items-center gap-x-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,17rem)] md:gap-x-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
          <div className="min-w-0">
            <p className="text-ink-900 mb-1.5 text-sm font-semibold sm:mb-2 sm:text-base">
              {eyebrow ?? (
                <Suspense fallback={<span className="invisible">Welcome</span>}>
                  <Welcome />
                </Suspense>
              )}
            </p>
            <h1
              className={`text-ink-950 text-[1.9rem] leading-[1.1] tracking-tight sm:text-[2.75rem] ${
                headingFont === "heading"
                  ? "font-heading font-bold tracking-[-0.025em]"
                  : "font-display font-semibold"
              }`}
            >
              {title}
            </h1>
            <div className="text-ink-700 mt-2 max-w-xl text-sm leading-relaxed sm:text-base">
              {children}
            </div>
          </div>
          {/* The picture sits on a soft white glow, with a shadow, floating gently. On wide
              screens it starts below the plan box pinned in the top-right corner, so the box
              never covers it. */}
          <div className="relative self-start sm:self-center lg:self-start lg:pt-14">
            <div
              aria-hidden="true"
              className="absolute inset-[6%] rounded-full bg-white/80 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-[18%] bottom-[2%] h-[14%] rounded-full bg-[#0b3550]/25 blur-xl"
            />
            <div className="animate-float relative drop-shadow-[0_18px_28px_rgba(11,61,53,0.28)]">
              {art}
            </div>
          </div>
        </div>
        {tiles && <div className="mt-4">{tiles}</div>}
      </div>
    </section>
  );
}

async function Welcome() {
  const user = await getCurrentUser();
  return (
    <>
      Welcome{user ? `, ${user.name}` : ""} <span aria-hidden="true">👋</span>
    </>
  );
}
