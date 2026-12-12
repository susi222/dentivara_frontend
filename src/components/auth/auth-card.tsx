import type { ReactNode } from "react";

/** `compact`: a wider, tighter card for longer forms (sign-up), so they fit on one screen. */
export function AuthCard({
  title,
  subtitle,
  children,
  compact = false,
}: {
  title: string;
  subtitle: ReactNode;
  children: ReactNode;
  compact?: boolean;
}) {
  return (
    <div
      className={`animate-fade-up shadow-lift relative w-full overflow-hidden rounded-[2rem] border border-white bg-white/95 backdrop-blur ${
        compact ? "max-w-xl p-6 sm:px-9 sm:py-5" : "max-w-md p-6 sm:p-10"
      }`}
    >
      <div
        aria-hidden="true"
        className="from-aqua-400 via-aqua-600 to-aqua-700 absolute inset-x-0 top-0 h-1 bg-gradient-to-r"
      />
      <h1
        className={`font-display text-ink-900 font-medium tracking-tight ${
          compact ? "text-2xl sm:text-[1.7rem]" : "text-3xl sm:text-[2.1rem]"
        }`}
      >
        {title}
      </h1>
      <p
        className={`text-ink-600 leading-relaxed ${
          compact ? "mt-1 text-sm" : "mt-2 text-base"
        }`}
      >
        {subtitle}
      </p>
      <div className={compact ? "mt-4 space-y-4" : "mt-8 space-y-6"}>
        {children}
      </div>
    </div>
  );
}
