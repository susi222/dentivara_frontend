/** A progress ring with the readiness percentage in the middle. */
export function ReadinessRing({
  percent,
  size = 120,
  label = "ready",
  tone = "light",
  headingFont = false,
  colors = ["#38bdf8", "#0369a1"],
  track,
}: {
  percent: number;
  size?: number;
  /** Small word under the number. */
  label?: string;
  /** "dark" for use on the dark banner. */
  tone?: "light" | "dark";
  /** The number in the dashboard's bold heading font instead of the serif. */
  headingFont?: boolean;
  /** Start and end colours of the filled arc. */
  colors?: [string, string];
  /** Colour of the unfilled ring; the tone's default when left out. */
  track?: string;
}) {
  // Small rings get a thinner stroke so "100%" still fits inside.
  const stroke =
    size < 56
      ? Math.max(4, Math.round(size / 10))
      : Math.max(8, Math.round(size / 12));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const value = Math.min(Math.max(percent, 0), 100);
  const gradientId = `ring-${size}-${tone}-${colors.join("").replace(/#/g, "")}`;
  return (
    <div
      role="img"
      aria-label={label ? `${value}% ${label}` : `${value}%`}
      className="relative shrink-0"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={colors[0]} />
            <stop offset="100%" stopColor={colors[1]} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          stroke={track}
          className={
            track
              ? undefined
              : tone === "dark"
                ? "stroke-white/15"
                : "stroke-aqua-50"
          }
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value / 100)}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <div
        aria-hidden="true"
        className="absolute inset-0 flex flex-col items-center justify-center"
      >
        <span
          className={`leading-none tracking-tight tabular-nums ${
            headingFont
              ? "font-heading font-extrabold"
              : "font-display font-medium"
          } ${tone === "dark" ? "text-white" : "text-ink-950"}`}
          // "100%" has one more digit, so it's set a little smaller to fit inside the ring.
          style={{ fontSize: size * (value === 100 ? 0.22 : 0.27) }}
        >
          {value}%
        </span>
        {label && (
          <span
            className={`mt-1 text-[11px] font-semibold tracking-[0.12em] uppercase ${
              tone === "dark" ? "text-aqua-300" : "text-ink-600"
            }`}
          >
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
