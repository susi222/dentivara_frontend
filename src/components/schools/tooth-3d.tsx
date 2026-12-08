/**
 * Banner illustration in a soft 3D / cartoon style: a glossy tooth wearing a graduation cap,
 * with a diploma, shiny bubbles and sparkles. Built from layered SVG gradients so it stays
 * sharp at any size. Decorative only. Gradient ids are fixed: one instance per page.
 */

// Molar outline (two cusps, two roots), drawn in a 158..322 x 57..350 box.
const TOOTH =
  "M164,120 C158,90 170,64 196,60 C214,57 228,66 240,78 C252,66 266,57 284,60 C310,64 322,90 316,120 C312,150 302,170 296,196 C292,214 296,240 292,268 C288,296 282,322 272,340 C266,350 254,348 252,336 C250,310 252,282 246,262 C243,252 237,252 234,262 C228,282 230,310 228,336 C226,348 214,350 208,340 C198,322 192,296 188,268 C184,240 188,214 184,196 C178,170 168,150 164,120 Z";

const GOLD = "#f2b84b";

function Sparkle({
  x,
  y,
  s,
  color = "white",
}: {
  x: number;
  y: number;
  s: number;
  color?: string;
}) {
  return (
    <path
      fill={color}
      d={`M${x},${y - s} Q${x},${y} ${x + s},${y} Q${x},${y} ${x},${y + s} Q${x},${y} ${x - s},${y} Q${x},${y} ${x},${y - s} Z`}
    />
  );
}

function Bubble({
  cx,
  cy,
  r,
  delay,
}: {
  cx: number;
  cy: number;
  r: number;
  delay: string;
}) {
  return (
    <g
      className="animate-float"
      style={{
        animationDelay: delay,
        transformBox: "fill-box",
        transformOrigin: "center",
      }}
    >
      <circle cx={cx} cy={cy} r={r} fill="url(#t3d-bubble)" />
      <ellipse
        cx={cx - r * 0.35}
        cy={cy - r * 0.4}
        rx={r * 0.32}
        ry={r * 0.2}
        fill="white"
        fillOpacity="0.85"
        transform={`rotate(-30 ${cx - r * 0.35} ${cy - r * 0.4})`}
      />
    </g>
  );
}

export function Tooth3D({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 420 400"
      fill="none"
      className={className}
    >
      <defs>
        <radialGradient id="t3d-body" cx="0.36" cy="0.22" r="0.85">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#f3faf7" />
          <stop offset="0.78" stopColor="#d6ebe3" />
          <stop offset="1" stopColor="#afd2c6" />
        </radialGradient>
        <linearGradient id="t3d-side" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0.5" stopColor="#0e5a50" stopOpacity="0" />
          <stop offset="1" stopColor="#0e5a50" stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id="t3d-base" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.55" stopColor="#0e5a50" stopOpacity="0" />
          <stop offset="1" stopColor="#0e5a50" stopOpacity="0.28" />
        </linearGradient>
        <radialGradient id="t3d-floor" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.5" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="t3d-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#4db39e" stopOpacity="0.45" />
          <stop offset="1" stopColor="#4db39e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="t3d-cap-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b6b61" />
          <stop offset="1" stopColor="#12302b" />
        </linearGradient>
        <linearGradient id="t3d-cap-side" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b3f38" />
          <stop offset="1" stopColor="#0b2420" />
        </linearGradient>
        <linearGradient id="t3d-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe08a" />
          <stop offset="1" stopColor="#d9962a" />
        </linearGradient>
        <linearGradient id="t3d-paper" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffdf6" />
          <stop offset="0.6" stopColor="#f3ead3" />
          <stop offset="1" stopColor="#d9c9a3" />
        </linearGradient>
        <radialGradient id="t3d-bubble" cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="0.35" stopColor="#a3dccd" />
          <stop offset="1" stopColor="#1d8a77" />
        </radialGradient>
        <filter id="t3d-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2" />
        </filter>
      </defs>

      {/* Glow behind and shadow under the tooth */}
      <circle cx="210" cy="190" r="170" fill="url(#t3d-glow)" />
      <ellipse cx="210" cy="372" rx="96" ry="13" fill="url(#t3d-floor)" />

      {/* Tooth with its cap, bobbing gently */}
      <g
        className="animate-float"
        style={{ transformBox: "fill-box", transformOrigin: "center" }}
      >
        <g transform="translate(-30 16)">
          <path d={TOOTH} fill="url(#t3d-body)" />
          <path d={TOOTH} fill="url(#t3d-side)" />
          <path d={TOOTH} fill="url(#t3d-base)" />
          <path d={TOOTH} stroke="#9cc7ba" strokeWidth="1.5" />
          {/* Shine */}
          <g filter="url(#t3d-soft)">
            <ellipse
              cx="196"
              cy="96"
              rx="20"
              ry="8"
              fill="white"
              transform="rotate(-28 196 96)"
            />
            <path
              d="M176,138 C174,166 180,192 186,212"
              stroke="white"
              strokeOpacity="0.7"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </g>
          <circle cx="214" cy="84" r="3.5" fill="white" />
          <path
            d="M292,140 C290,170 284,190 280,210"
            stroke="white"
            strokeOpacity="0.35"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>

        {/* Graduation cap with a gold tassel */}
        <g transform="translate(212 72) rotate(-9)">
          <path
            d="M-40,2 L-40,22 C-20,36 20,36 40,22 L40,2 Z"
            fill="url(#t3d-cap-side)"
          />
          <polygon points="-74,0 0,27 74,0 74,6 0,33 -74,6" fill="#0b2420" />
          <polygon points="0,-27 74,0 0,27 -74,0" fill="url(#t3d-cap-top)" />
          <polygon
            points="0,-27 74,0 0,27 -74,0"
            fill="none"
            stroke="white"
            strokeOpacity="0.18"
          />
          <path
            d="M0,0 C26,4 50,6 62,9 L62,40"
            stroke={GOLD}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="0" cy="0" r="4.5" fill="url(#t3d-gold)" />
          <path d="M56,40 h12 l2,18 h-16 Z" fill="url(#t3d-gold)" />
          <path
            d="M58,58 v6 M62,58 v8 M66,58 v6"
            stroke="#d9962a"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      </g>

      {/* Rolled diploma with a coral ribbon */}
      <g
        className="animate-float"
        style={{
          animationDelay: "-2.5s",
          transformBox: "fill-box",
          transformOrigin: "center",
        }}
      >
        <g transform="translate(40 300) rotate(-16)">
          <rect
            x="0"
            y="-15"
            width="112"
            height="30"
            rx="15"
            fill="url(#t3d-paper)"
          />
          <ellipse
            cx="112"
            cy="0"
            rx="7"
            ry="15"
            fill="#efe3c6"
            stroke="#cbb88d"
          />
          <path
            d="M112,-6 a4,4 0 1 1 -1,8"
            stroke="#cbb88d"
            strokeWidth="1.5"
            fill="none"
          />
          <rect x="50" y="-16" width="13" height="32" rx="2" fill="#ee6b58" />
          <path d="M53,16 L48,34 L55,29 L60,35 L60,16 Z" fill="#d4513f" />
          <path
            d="M10,-8 h34"
            stroke="white"
            strokeOpacity="0.8"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      </g>

      <Bubble cx={344} cy={104} r={17} delay="-1s" />
      <Bubble cx={360} cy={258} r={10} delay="-3.5s" />
      <Bubble cx={78} cy={120} r={12} delay="-5s" />

      <Sparkle x={330} y={46} s={11} color={GOLD} />
      <Sparkle x={66} y={218} s={8} />
      <Sparkle x={372} y={186} s={7} />
      <Sparkle x={116} y={56} s={6} color={GOLD} />
    </svg>
  );
}
