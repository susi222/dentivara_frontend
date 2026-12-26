import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

/**
 * The card every sign-in page uses (log in, sign up, forgot password), so they all look the
 * same: a centred heading, the form, then the way to the other page. Kept compact so the
 * longest form, sign-up, fits on a laptop screen without scrolling.
 * `switchTo`: the other page, as a line under the main button ("Already have an account?
 * Log in →") with a bold link.
 */
export function AuthCard({
  title,
  subtitle,
  children,
  switchTo,
}: {
  title: string;
  subtitle: ReactNode;
  children: ReactNode;
  switchTo?: { prompt: string; label: string; href: string };
}) {
  return (
    <div className="animate-fade-up relative w-full max-w-[34rem] overflow-hidden rounded-3xl border border-white/80 bg-white p-6 shadow-[0_1px_2px_rgb(11_53_80/0.06),0_24px_60px_-28px_rgb(11_53_80/0.35)] sm:px-9 sm:pt-8 sm:pb-6 short:sm:pt-6 short:sm:pb-4">
      <div
        aria-hidden="true"
        className="from-aqua-400 via-aqua-600 to-aqua-700 absolute inset-x-0 top-0 h-1 bg-gradient-to-r"
      />
      <header className="text-center">
        <h1 className="font-display text-ink-950 text-2xl font-medium tracking-tight sm:text-[1.7rem] short:sm:text-2xl">
          {title}
        </h1>
        <p className="text-ink-600 mt-1 text-sm leading-relaxed">{subtitle}</p>
      </header>
      <div className="mt-4 space-y-4">{children}</div>
      {switchTo && (
        <p className="text-ink-600 mt-4 text-center text-sm">
          {switchTo.prompt}{" "}
          <Link
            href={switchTo.href}
            className="group text-aqua-700 hover:text-ink-900 inline-flex min-h-11 -my-2.5 items-center gap-1 font-semibold underline-offset-4 hover:underline"
          >
            {switchTo.label}
            <ArrowRight
              aria-hidden="true"
              className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </Link>
        </p>
      )}
    </div>
  );
}
