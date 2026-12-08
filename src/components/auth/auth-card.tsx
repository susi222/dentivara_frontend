import type { ReactNode } from "react";

export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="animate-fade-up shadow-lift relative w-full max-w-md overflow-hidden rounded-[2rem] border border-white bg-white/95 p-6 backdrop-blur sm:p-10">
      <div
        aria-hidden="true"
        className="from-aqua-400 via-aqua-600 to-aqua-700 absolute inset-x-0 top-0 h-1 bg-gradient-to-r"
      />
      <h1 className="font-display text-ink-900 text-3xl font-medium tracking-tight sm:text-[2.1rem]">
        {title}
      </h1>
      <p className="text-ink-600 mt-2 text-base leading-relaxed">{subtitle}</p>
      <div className="mt-8 space-y-6">{children}</div>
    </div>
  );
}
