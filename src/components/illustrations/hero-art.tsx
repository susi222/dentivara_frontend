/**
 * Page header illustrations in a soft 3D style: a glossy tooth with dental books, a mirror, a
 * clipboard or a magnifier, among leaves and sparkles. Built from layered SVG gradients (the
 * same tooth as Tooth3D), so they stay sharp at any size. Decorative only. Each scene uses its
 * own gradient id prefix, so several can share a page.
 */

// Molar outline (two cusps, two roots), drawn in a 158..322 x 57..350 box.
const TOOTH =
  "M164,120 C158,90 170,64 196,60 C214,57 228,66 240,78 C252,66 266,57 284,60 C310,64 322,90 316,120 C312,150 302,170 296,196 C292,214 296,240 292,268 C288,296 282,322 272,340 C266,350 254,348 252,336 C250,310 252,282 246,262 C243,252 237,252 234,262 C228,282 230,310 228,336 C226,348 214,350 208,340 C198,322 192,296 188,268 C184,240 188,214 184,196 C178,170 168,150 164,120 Z";

const GOLD = "#f5c451";

function Defs({ p }: { p: string }) {
  return (
    <defs>
      <radialGradient id={`${p}-body`} cx="0.36" cy="0.22" r="0.85">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.5" stopColor="#f4fbf8" />
        <stop offset="0.8" stopColor="#dbeee7" />
        <stop offset="1" stopColor="#b5d8cc" />
      </radialGradient>
      <linearGradient id={`${p}-side`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0.55" stopColor="#0e5a50" stopOpacity="0" />
        <stop offset="1" stopColor="#0e5a50" stopOpacity="0.22" />
      </linearGradient>
      <radialGradient id={`${p}-glow`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#7fd6bf" stopOpacity="0.5" />
        <stop offset="1" stopColor="#7fd6bf" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${p}-floor`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#0b3d35" stopOpacity="0.28" />
        <stop offset="1" stopColor="#0b3d35" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${p}-leaf`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#6fd8b4" />
        <stop offset="1" stopColor="#13866a" />
      </linearGradient>
      <linearGradient id={`${p}-teal`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#4cc2a6" />
        <stop offset="1" stopColor="#167a66" />
      </linearGradient>
      <linearGradient id={`${p}-teal-light`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#8fe0cb" />
        <stop offset="1" stopColor="#3aae93" />
      </linearGradient>
      <linearGradient id={`${p}-pages`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="1" stopColor="#e3efe9" />
      </linearGradient>
      <radialGradient id={`${p}-glass`} cx="0.35" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.55" stopColor="#d7eef3" />
        <stop offset="1" stopColor="#8ec9d6" />
      </radialGradient>
      <linearGradient id={`${p}-metal`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#1d7f86" />
        <stop offset="0.5" stopColor="#7dd3d0" />
        <stop offset="1" stopColor="#1d7f86" />
      </linearGradient>
      <linearGradient id={`${p}-gold`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff2b8" />
        <stop offset="1" stopColor="#f0b43a" />
      </linearGradient>
      <linearGradient id={`${p}-disc`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f4fffb" />
        <stop offset="1" stopColor="#a9e4d2" />
      </linearGradient>
      <linearGradient id={`${p}-disc-side`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#3aa98b" />
        <stop offset="0.45" stopColor="#7fd8bd" />
        <stop offset="1" stopColor="#2f9c83" />
      </linearGradient>
      <filter id={`${p}-soft`} x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="2" />
      </filter>
    </defs>
  );
}

/** The glossy tooth, `s` times its drawn size, with its top-left corner at x, y. */
function Tooth({
  p,
  x,
  y,
  s,
  float = true,
}: {
  p: string;
  x: number;
  y: number;
  s: number;
  float?: boolean;
}) {
  return (
    <g
      className={float ? "animate-float" : undefined}
      style={{ transformBox: "fill-box", transformOrigin: "center" }}
    >
      <g transform={`translate(${x} ${y}) scale(${s}) translate(-158 -57)`}>
        <path d={TOOTH} fill={`url(#${p}-body)`} />
        <path d={TOOTH} fill={`url(#${p}-side)`} />
        <path d={TOOTH} stroke="#a6d0c3" strokeWidth="1.5" />
        <g filter={`url(#${p}-soft)`}>
          <ellipse
            cx="198"
            cy="98"
            rx="22"
            ry="9"
            fill="white"
            transform="rotate(-28 198 98)"
          />
          <path
            d="M176,138 C174,166 180,192 186,212"
            stroke="white"
            strokeOpacity="0.8"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </g>
        <circle cx="216" cy="84" r="4" fill="white" />
      </g>
    </g>
  );
}

/** A leaf `len` long, rotated `rot` degrees, growing from x, y. */
function Leaf({
  p,
  x,
  y,
  rot,
  len = 60,
}: {
  p: string;
  x: number;
  y: number;
  rot: number;
  len?: number;
}) {
  const k = len / 60;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
      <path
        d="M0,0 C8,-26 40,-34 62,-14 C44,8 16,12 0,0 Z"
        fill={`url(#${p}-leaf)`}
      />
      <path
        d="M3,-1 C22,-9 40,-13 58,-13"
        stroke="white"
        strokeOpacity="0.45"
        strokeWidth="1.4"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}

function Sparkle({
  x,
  y,
  s,
  color = GOLD,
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

/** One book lying flat, `w` wide, with a label on its spine. */
function Book({
  p,
  x,
  y,
  w,
  label,
}: {
  p: string;
  x: number;
  y: number;
  w: number;
  label: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* Pages, then the cover around them */}
      <rect
        x="6"
        y="2"
        width={w - 8}
        height="30"
        rx="4"
        fill={`url(#${p}-pages)`}
      />
      <path
        d={`M${w - 4},6 h4 M${w - 4},14 h4 M${w - 4},22 h4`}
        stroke="#c9ddd5"
        strokeWidth="1.2"
      />
      <rect
        x="0"
        y="0"
        width={w - 6}
        height="34"
        rx="6"
        fill={`url(#${p}-teal)`}
      />
      <rect
        x="4"
        y="3"
        width={w - 14}
        height="5"
        rx="2.5"
        fill="white"
        fillOpacity="0.25"
      />
      <text
        x={(w - 6) / 2}
        y="25"
        textAnchor="middle"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fontSize="17"
        fontWeight="800"
        letterSpacing="1.5"
        fill="white"
      >
        {label}
      </text>
    </g>
  );
}

/** A stack of two books labelled DDS and DMD. */
function Books({
  p,
  x,
  y,
  s = 1,
}: {
  p: string;
  x: number;
  y: number;
  s?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="62" cy="76" rx="70" ry="9" fill={`url(#${p}-floor)`} />
      <Book p={p} x={8} y={0} w={110} label="DDS" />
      <Book p={p} x={0} y={36} w={124} label="DMD" />
    </g>
  );
}

/** A dental mirror: the head at x, y and the handle reaching down-left. */
function Mirror({
  p,
  x,
  y,
  rot = 32,
  len = 190,
}: {
  p: string;
  x: number;
  y: number;
  rot?: number;
  len?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect
        x="-5"
        y="24"
        width="10"
        height={len}
        rx="5"
        fill={`url(#${p}-metal)`}
      />
      <rect
        x="-2"
        y="30"
        width="3"
        height={len - 14}
        rx="1.5"
        fill="white"
        fillOpacity="0.4"
      />
      <circle r="28" fill={`url(#${p}-metal)`} />
      <circle r="22" fill={`url(#${p}-glass)`} />
      <ellipse
        cx="-8"
        cy="-9"
        rx="9"
        ry="5"
        fill="white"
        fillOpacity="0.9"
        transform="rotate(-35 -8 -9)"
      />
    </g>
  );
}

/** A clipboard with three ticked lines, `w` wide. */
function Clipboard({
  p,
  x,
  y,
  w = 130,
  rot = -6,
}: {
  p: string;
  x: number;
  y: number;
  w?: number;
  rot?: number;
}) {
  const h = w * 1.3;
  const rows = [0.3, 0.52, 0.74];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect
        x="6"
        y="8"
        width={w}
        height={h}
        rx="14"
        fill="#0b3d35"
        fillOpacity="0.12"
      />
      <rect width={w} height={h} rx="14" fill={`url(#${p}-teal)`} />
      <rect
        x="10"
        y="16"
        width={w - 20}
        height={h - 26}
        rx="8"
        fill={`url(#${p}-pages)`}
      />
      {/* Clip */}
      <rect
        x={w / 2 - 24}
        y="-8"
        width="48"
        height="20"
        rx="7"
        fill={`url(#${p}-teal-light)`}
      />
      <circle cx={w / 2} cy="-1" r="4" fill="white" fillOpacity="0.85" />
      {rows.map((r) => {
        const ry = h * r;
        return (
          <g key={r}>
            <circle cx="30" cy={ry} r="10" fill="#e3f6ef" />
            <path
              d={`M24,${ry} l4.5,4.5 l8,-9`}
              stroke="#1d9a7c"
              strokeWidth="3.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <rect
              x="48"
              y={ry - 4}
              width={w - 70}
              height="8"
              rx="4"
              fill="#bfe3d7"
            />
          </g>
        );
      })}
    </g>
  );
}

function Magnifier({
  p,
  x,
  y,
  s = 1,
}: {
  p: string;
  x: number;
  y: number;
  s?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(-40)`}>
      <rect x="-6" y="30" width="12" height="54" rx="6" fill="#1f5f86" />
      <rect
        x="-7"
        y="26"
        width="14"
        height="10"
        rx="3"
        fill={`url(#${p}-metal)`}
      />
      <circle r="32" fill="#2c6f9a" />
      <circle r="25" fill={`url(#${p}-glass)`} fillOpacity="0.9" />
      <ellipse
        cx="-9"
        cy="-10"
        rx="10"
        ry="5"
        fill="white"
        fillOpacity="0.85"
        transform="rotate(-35 -9 -10)"
      />
    </g>
  );
}

/** A school information card: a building icon over text lines. */
function DocCard({
  p,
  x,
  y,
  rot,
}: {
  p: string;
  x: number;
  y: number;
  rot: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect
        x="5"
        y="7"
        width="104"
        height="134"
        rx="12"
        fill="#0b3d35"
        fillOpacity="0.1"
      />
      <rect
        width="104"
        height="134"
        rx="12"
        fill={`url(#${p}-pages)`}
        stroke="#d4e9e1"
      />
      {/* Building */}
      <g transform="translate(52 34)" fill="#2aa68a">
        <polygon points="-20,-6 0,-18 20,-6" />
        <rect x="-18" y="-4" width="36" height="4" rx="1" />
        <rect x="-15" y="2" width="5" height="14" rx="1" />
        <rect x="-2.5" y="2" width="5" height="14" rx="1" />
        <rect x="10" y="2" width="5" height="14" rx="1" />
        <rect x="-20" y="17" width="40" height="4" rx="1" />
      </g>
      {[66, 82, 98, 114].map((ly, i) => (
        <g key={ly}>
          <circle cx="20" cy={ly} r="3" fill="#7cc9b5" />
          <rect
            x="30"
            y={ly - 3}
            width={i % 2 ? 46 : 58}
            height="6"
            rx="3"
            fill="#cfe7df"
          />
        </g>
      ))}
    </g>
  );
}

function Svg({
  viewBox,
  className,
  children,
}: {
  viewBox: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <svg aria-hidden="true" viewBox={viewBox} fill="none" className={className}>
      {children}
    </svg>
  );
}

/** A glowing round stand under the tooth, its top at cy. */
function Pedestal({
  p,
  cx,
  cy,
  rx,
}: {
  p: string;
  cx: number;
  cy: number;
  rx: number;
}) {
  const ry = rx * 0.22;
  return (
    <g>
      <ellipse
        cx={cx}
        cy={cy + 26}
        rx={rx * 1.15}
        ry={ry * 1.2}
        fill={`url(#${p}-floor)`}
      />
      <ellipse cx={cx} cy={cy + 16} rx={rx} ry={ry} fill="#2f9c83" />
      <rect
        x={cx - rx}
        y={cy}
        width={rx * 2}
        height="16"
        fill={`url(#${p}-disc-side)`}
      />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${p}-disc)`} />
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx * 0.78}
        ry={ry * 0.72}
        stroke="white"
        strokeOpacity="0.8"
        strokeWidth="1.5"
      />
    </g>
  );
}

/** The back half of a gold ring around the tooth (drawn before it). */
function OrbitBack({ cx, cy, rx }: { cx: number; cy: number; rx: number }) {
  const ry = rx * 0.2;
  return (
    <path
      d={`M${cx - rx},${cy} A${rx},${ry} 0 0 1 ${cx + rx},${cy}`}
      stroke={GOLD}
      strokeOpacity="0.45"
      strokeWidth="2.5"
      fill="none"
      transform={`rotate(-8 ${cx} ${cy})`}
    />
  );
}

/** The front half of the gold ring (drawn after the tooth). */
function OrbitFront({ cx, cy, rx }: { cx: number; cy: number; rx: number }) {
  const ry = rx * 0.2;
  return (
    <g transform={`rotate(-8 ${cx} ${cy})`}>
      <path
        d={`M${cx - rx},${cy} A${rx},${ry} 0 0 0 ${cx + rx},${cy}`}
        stroke={GOLD}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx={cx + rx * 0.55} cy={cy + ry * 0.83} r="3.5" fill="#fff6d6" />
    </g>
  );
}

/** A pen, lying at an angle, its tip at x, y. */
function Pen({
  p,
  x,
  y,
  rot = -35,
}: {
  p: string;
  x: number;
  y: number;
  rot?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d="M0,0 L-7,-18 L7,-18 Z" fill="#e9f3ef" />
      <path d="M0,0 L-2.5,-7 L2.5,-7 Z" fill="#0b3d35" />
      <rect
        x="-8"
        y="-128"
        width="16"
        height="112"
        rx="7"
        fill={`url(#${p}-teal)`}
      />
      <rect
        x="-4"
        y="-122"
        width="4"
        height="96"
        rx="2"
        fill="white"
        fillOpacity="0.35"
      />
      <rect
        x="-9"
        y="-30"
        width="18"
        height="10"
        rx="3"
        fill={`url(#${p}-metal)`}
      />
      <rect
        x="6"
        y="-122"
        width="5"
        height="44"
        rx="2.5"
        fill={`url(#${p}-metal)`}
      />
    </g>
  );
}

/** Schools dashboard: a tooth on a stand with DDS and DMD books and a dental mirror. */
export function SchoolsArt({ className }: { className?: string }) {
  const p = "hs";
  return (
    <Svg viewBox="0 0 460 320" className={className}>
      <Defs p={p} />
      <ellipse cx="250" cy="160" rx="210" ry="150" fill={`url(#${p}-glow)`} />
      <Pedestal p={p} cx={272} cy={262} rx={104} />
      <Leaf p={p} x={58} y={240} rot={-160} len={84} />
      <Leaf p={p} x={56} y={244} rot={-122} len={96} />
      <Leaf p={p} x={62} y={244} rot={-84} len={86} />
      <Books p={p} x={30} y={198} s={1.3} />
      <OrbitBack cx={272} cy={190} rx={110} />
      <Tooth p={p} x={212} y={36} s={0.76} />
      <OrbitFront cx={272} cy={190} rx={110} />
      <Leaf p={p} x={372} y={276} rot={-70} len={86} />
      <Leaf p={p} x={378} y={276} rot={-28} len={76} />
      <Mirror p={p} x={404} y={70} rot={34} len={178} />
      <Sparkle x={330} y={30} s={15} />
      <Sparkle x={356} y={70} s={9} />
      <Sparkle x={170} y={56} s={7} color="#ffffff" />
    </Svg>
  );
}

/** Saved schools: a ticked clipboard beside a tooth on a stand, and a mirror. */
export function SavedArt({ className }: { className?: string }) {
  const p = "hv";
  return (
    <Svg viewBox="0 0 460 320" className={className}>
      <Defs p={p} />
      <ellipse cx="240" cy="160" rx="210" ry="150" fill={`url(#${p}-glow)`} />
      <Pedestal p={p} cx={262} cy={262} rx={112} />
      <Leaf p={p} x={92} y={262} rot={-160} len={86} />
      <Leaf p={p} x={88} y={266} rot={-120} len={96} />
      <Clipboard p={p} x={104} y={60} w={136} rot={-6} />
      <OrbitBack cx={292} cy={192} rx={96} />
      <Tooth p={p} x={232} y={44} s={0.74} />
      <OrbitFront cx={292} cy={192} rx={96} />
      <Leaf p={p} x={384} y={278} rot={-70} len={84} />
      <Leaf p={p} x={390} y={278} rot={-28} len={72} />
      <Mirror p={p} x={408} y={70} rot={30} len={176} />
      <Sparkle x={318} y={30} s={14} />
      <Sparkle x={344} y={70} s={8} />
    </Svg>
  );
}

/** Compare: books, a tooth on a stand, and a ticked clipboard under a magnifier. */
export function CompareArt({ className }: { className?: string }) {
  const p = "hc";
  return (
    <Svg viewBox="-24 0 484 320" className={className}>
      <Defs p={p} />
      <ellipse cx="240" cy="160" rx="210" ry="150" fill={`url(#${p}-glow)`} />
      <Pedestal p={p} cx={232} cy={264} rx={104} />
      <Leaf p={p} x={64} y={240} rot={-160} len={72} />
      <Leaf p={p} x={62} y={244} rot={-122} len={84} />
      <Books p={p} x={40} y={200} s={1.18} />
      <OrbitBack cx={230} cy={192} rx={96} />
      <Tooth p={p} x={170} y={44} s={0.74} />
      <OrbitFront cx={230} cy={192} rx={96} />
      <Clipboard p={p} x={300} y={56} w={118} rot={8} />
      <Leaf p={p} x={404} y={276} rot={-60} len={66} />
      <Magnifier p={p} x={376} y={220} s={0.9} />
      <Sparkle x={300} y={28} s={14} />
      <Sparkle x={324} y={58} s={8} />
    </Svg>
  );
}

/** Applications: a big ticked clipboard, a tooth on a stand and a pen. */
export function ApplicationsArt({ className }: { className?: string }) {
  const p = "ha";
  return (
    <Svg viewBox="0 0 460 320" className={className}>
      <Defs p={p} />
      <ellipse cx="240" cy="160" rx="210" ry="150" fill={`url(#${p}-glow)`} />
      <Pedestal p={p} cx={250} cy={262} rx={130} />
      <Leaf p={p} x={84} y={262} rot={-160} len={90} />
      <Leaf p={p} x={80} y={266} rot={-118} len={98} />
      <Clipboard p={p} x={98} y={40} w={150} rot={-7} />
      <OrbitBack cx={306} cy={196} rx={92} />
      <Tooth p={p} x={250} y={60} s={0.7} />
      <OrbitFront cx={306} cy={196} rx={92} />
      <Pen p={p} x={384} y={248} rot={22} />
      <Leaf p={p} x={392} y={280} rot={-40} len={70} />
      <Sparkle x={330} y={34} s={15} />
      <Sparkle x={362} y={76} s={9} />
      <Sparkle x={86} y={56} s={7} color="#ffffff" />
    </Svg>
  );
}

/** Interview prep: a ticked clipboard and a tooth on a stand. */
export function PrepArt({ className }: { className?: string }) {
  const p = "hp";
  return (
    <Svg viewBox="0 0 460 320" className={className}>
      <Defs p={p} />
      <ellipse cx="240" cy="160" rx="210" ry="150" fill={`url(#${p}-glow)`} />
      <Pedestal p={p} cx={246} cy={262} rx={132} />
      <Leaf p={p} x={84} y={262} rot={-160} len={90} />
      <Leaf p={p} x={80} y={266} rot={-118} len={98} />
      <Clipboard p={p} x={110} y={36} w={146} rot={-9} />
      <OrbitBack cx={300} cy={196} rx={94} />
      <Tooth p={p} x={244} y={56} s={0.72} />
      <OrbitFront cx={300} cy={196} rx={94} />
      <Leaf p={p} x={392} y={280} rot={-70} len={84} />
      <Leaf p={p} x={398} y={280} rot={-28} len={72} />
      <Sparkle x={344} y={30} s={15} />
      <Sparkle x={374} y={72} s={9} />
    </Svg>
  );
}

/** Compare empty state: two school cards with a tooth in front. */
export function CompareEmptyArt({ className }: { className?: string }) {
  const p = "he";
  return (
    <Svg viewBox="0 0 420 240" className={className}>
      <Defs p={p} />
      <ellipse cx="210" cy="130" rx="190" ry="110" fill={`url(#${p}-glow)`} />
      <DocCard p={p} x={92} y={46} rot={-8} />
      <DocCard p={p} x={226} y={32} rot={8} />
      <Leaf p={p} x={96} y={214} rot={-160} len={64} />
      <Leaf p={p} x={92} y={218} rot={-118} len={70} />
      <Leaf p={p} x={326} y={218} rot={-62} len={70} />
      <Leaf p={p} x={330} y={216} rot={-20} len={60} />
      <ellipse cx="210" cy="228" rx="50" ry="7" fill={`url(#${p}-floor)`} />
      <Tooth p={p} x={172} y={92} s={0.46} />
      <Sparkle x={250} y={26} s={13} />
      <Sparkle x={272} y={52} s={8} />
    </Svg>
  );
}

/**
 * A campus scene in soft mint: a columned hall with a flag, trees and clouds. Used on school
 * cards and the empty compare panels. `id` keeps its gradients apart from other copies.
 */
export function CampusArt({
  id,
  className,
}: {
  id: string;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 130"
      fill="none"
      className={className}
    >
      <defs>
        <linearGradient id={`${id}-hall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d3eee5" />
        </linearGradient>
        <linearGradient id={`${id}-tree`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fdcc2" />
          <stop offset="1" stopColor="#3aa98b" />
        </linearGradient>
      </defs>
      {/* Clouds */}
      <g fill="white" fillOpacity="0.9">
        <ellipse cx="42" cy="30" rx="18" ry="7" />
        <ellipse cx="54" cy="25" rx="12" ry="8" />
        <ellipse cx="190" cy="22" rx="16" ry="6" />
        <ellipse cx="200" cy="18" rx="10" ry="7" />
      </g>
      {/* Ground */}
      <ellipse cx="120" cy="122" rx="118" ry="10" fill="#bfe8da" />
      {/* Hall */}
      <g>
        <line
          x1="120"
          y1="18"
          x2="120"
          y2="38"
          stroke="#2f9c83"
          strokeWidth="2"
        />
        <path d="M120,18 L136,22 L120,27 Z" fill="#2f9c83" />
        <path
          d="M68,58 L120,36 L172,58 Z"
          fill={`url(#${id}-hall)`}
          stroke="#9fd6c4"
        />
        <rect x="70" y="58" width="100" height="6" rx="1.5" fill="#bfe3d7" />
        {[78, 96, 114, 132, 150].map((x) => (
          <rect
            key={x}
            x={x}
            y="66"
            width="10"
            height="40"
            rx="2"
            fill={`url(#${id}-hall)`}
            stroke="#a9dccb"
          />
        ))}
        <rect
          x="64"
          y="106"
          width="112"
          height="8"
          rx="2"
          fill="#cfeee3"
          stroke="#a9dccb"
        />
      </g>
      {/* Trees */}
      {[
        [34, 96, 22],
        [56, 104, 16],
        [196, 96, 22],
        [216, 106, 15],
      ].map(([x, y, r]) => (
        <g key={x}>
          <rect x={x - 2} y={y} width="4" height="16" rx="2" fill="#5aa88f" />
          <circle cx={x} cy={y - r * 0.3} r={r} fill={`url(#${id}-tree)`} />
        </g>
      ))}
    </svg>
  );
}
