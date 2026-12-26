import Link from "next/link";

export function ToothMark({ className = "size-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
      fill="currentColor"
    >
      <path d="M16 5.2c-2.1-1.5-4.8-1.9-7.1-.9C6.1 5.5 4.6 8.2 5 11.4c.3 2.5 1.3 4.2 1.9 6.7.6 2.5.7 5.4 1.6 8.2.4 1.3 1.3 2 2.3 1.8 1.3-.3 1.7-1.9 2.3-4.2.5-1.9 1.1-3.3 2.9-3.3s2.4 1.4 2.9 3.3c.6 2.3 1 3.9 2.3 4.2 1 .2 1.9-.5 2.3-1.8.9-2.8 1-5.7 1.6-8.2.6-2.5 1.6-4.2 1.9-6.7.4-3.2-1.1-5.9-3.9-7.1-2.3-1-5-.6-7.1.9Z" />
    </svg>
  );
}

/**
 * `narrow`: on screens under 420px only the tooth shows (the name stays for screen readers), so
 * the signed-in top bar has room for the plan badge.
 */
export function Logo({
  onDark = false,
  narrow = false,
}: {
  onDark?: boolean;
  narrow?: boolean;
}) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-2.5 text-xl font-semibold tracking-tight ${onDark ? "text-white" : "text-ink-900"}`}
    >
      <span
        aria-hidden="true"
        className="from-aqua-400 to-aqua-700 flex size-9 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm"
      >
        <ToothMark className="size-5" />
      </span>
      <span
        className={`font-display text-2xl ${narrow ? "max-[419px]:sr-only" : ""}`}
      >
        Denti<span className="italic">Vara</span>
      </span>
    </Link>
  );
}
