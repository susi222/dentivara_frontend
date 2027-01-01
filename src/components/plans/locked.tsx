import { Lock } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

/** A small "Paid plans" pill with a lock, for a locked school or item. */
export function LockedTag({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-amber-800 ${className}`}
    >
      <Lock aria-hidden="true" className="size-3" />
      Paid plans
    </span>
  );
}

/** "Upgrade" link to the My plan page. */
export function UpgradeLink({
  children = "Upgrade",
  className = "",
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href="/plan"
      className={`relative z-10 inline-flex min-h-11 items-center sm:min-h-10 justify-center gap-1.5 rounded-full bg-amber-500 px-4 text-sm font-semibold text-white transition-colors hover:bg-amber-600 ${className}`}
    >
      <Lock aria-hidden="true" className="size-3.5" />
      {children}
    </Link>
  );
}

/**
 * A blurred stand-in for content the Free plan can't see, with a message and an Upgrade link on
 * top. The blurred lines are decoration only (nothing real is behind them).
 */
export function LockedPanel({
  title,
  children,
  className = "",
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`border-ink-100 relative overflow-hidden rounded-2xl border bg-white ${className}`}
    >
      <div aria-hidden="true" className="space-y-3 p-5 blur-[3px] select-none">
        {[80, 65, 90, 55].map((width) => (
          <div key={width} className="flex items-center gap-3">
            <span className="bg-ink-100 size-5 shrink-0 rounded-full" />
            <span
              className="bg-ink-100 h-3 rounded-full"
              style={{ width: `${width}%` }}
            />
          </div>
        ))}
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/60 p-4 text-center">
        <p className="text-ink-950 flex items-center gap-1.5 text-sm font-semibold">
          <Lock aria-hidden="true" className="size-4 text-amber-600" />
          {title}
        </p>
        <p className="text-ink-700 max-w-sm text-sm">{children}</p>
        <UpgradeLink className="mt-1" />
      </div>
    </div>
  );
}
