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
}: {
  /** A short line above the title. Defaults to "Welcome, {name} 👋". */
  eyebrow?: ReactNode;
  title: ReactNode;
  /** The intro under the title. */
  children: ReactNode;
  art: ReactNode;
  /** A row of stat tiles under the title (StatTiles). */
  tiles?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#dff5ee] via-[#f1faf7] to-[#e6f4f3]">
      {/* Soft colour blobs and waves behind the content */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-[10%] size-96 rounded-full bg-[#bdebdc]/60 blur-3xl"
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

      <div className="relative mx-auto w-full max-w-6xl px-5 pt-7 pb-6 sm:px-8 md:pt-9">
        <div className="grid grid-cols-[minmax(0,1fr)_7.5rem] items-center gap-x-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] md:gap-x-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,29rem)]">
          <div className="min-w-0">
            <p className="text-ink-900 mb-1.5 text-sm font-semibold sm:mb-2 sm:text-base">
              {eyebrow ?? (
                <Suspense fallback={<span className="invisible">Welcome</span>}>
                  <Welcome />
                </Suspense>
              )}
            </p>
            <h1 className="font-display text-ink-950 text-[1.9rem] leading-[1.1] font-semibold tracking-tight sm:text-5xl">
              {title}
            </h1>
            <div className="text-ink-700 mt-3 max-w-xl text-sm leading-relaxed sm:text-base">
              {children}
            </div>
          </div>
          {/* The picture sits on a soft white glow, with a shadow, floating gently. */}
          <div className="relative self-start sm:self-center">
            <div
              aria-hidden="true"
              className="absolute inset-[6%] rounded-full bg-white/80 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-[18%] bottom-[2%] h-[14%] rounded-full bg-[#0b3d35]/25 blur-xl"
            />
            <div className="animate-float relative drop-shadow-[0_18px_28px_rgba(11,61,53,0.28)]">
              {art}
            </div>
          </div>
        </div>
        {tiles && <div className="mt-6">{tiles}</div>}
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
