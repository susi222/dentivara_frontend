import { ToothMark } from "@/components/layout/logo";

/**
 * The DentiVara spinner: the readiness ring's look (pale aqua track, aqua gradient arc) turning
 * around the tooth from the logo. Decorative; PageSpinner adds the words screen readers hear.
 */
export function BrandSpinner({ size = 56 }: { size?: number }) {
  const stroke = Math.max(4, Math.round(size / 12));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <span
      aria-hidden="true"
      className="relative inline-grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="absolute inset-0 animate-spin [animation-duration:900ms] motion-reduce:[animation-duration:2.5s]"
      >
        <defs>
          <linearGradient id="dv-spinner-arc" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0369a1" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className="stroke-aqua-300/50"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#dv-spinner-arc)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${c * 0.3} ${c}`}
        />
      </svg>
      <ToothMark className="text-aqua-700 relative size-[42%]" />
    </span>
  );
}

/**
 * The one loading look of the app: the spinner with a short line under it, centred in the space
 * the content will take. Screen readers hear the line once (role="status").
 */
export function PageSpinner({
  label = "Loading…",
  className = "min-h-64",
}: {
  /** What is loading, e.g. "Loading your plan…". */
  label?: string;
  /** Height and spacing of the area; defaults to a block about the size of a card. */
  className?: string;
}) {
  return (
    <div
      role="status"
      className={`flex flex-col items-center justify-center gap-3 ${className}`}
    >
      <BrandSpinner />
      <span className="text-ink-700 text-sm font-medium">{label}</span>
    </div>
  );
}
