/**
 * Shared pieces for the landing-page illustrations: a faceted "crystal" tooth, speech bubbles,
 * sparkles and simple props (school, clipboard, calendar…). Everything is inline SVG drawn with
 * theme color classes, so the illustrations match the site and stay sharp at any size.
 */
import type { ReactNode } from "react";

export const SKIN = "fill-[#f1d3bb]";

// ---------------------------------------------------------------- crystal tooth

// Molar outline and inner points for the faceted (low-poly) tooth, in a 138..324 x 66..336 box.
const P = {
  A: "150,92",
  B: "190,68",
  C: "230,86",
  D: "272,66",
  E: "312,92",
  F: "324,150",
  G: "306,214",
  H: "296,292",
  I: "284,334",
  J: "262,322",
  K: "250,252",
  W: "231,240",
  V: "212,252",
  U: "200,324",
  T: "178,336",
  S: "166,292",
  Q: "156,214",
  R: "138,150",
  X1: "190,120",
  X2: "272,118",
  X3: "231,150",
  X4: "196,196",
  X5: "266,196",
  X6: "231,206",
} as const;

type Point = keyof typeof P;

const OUTLINE: Point[] = [
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
  "K",
  "W",
  "V",
  "U",
  "T",
  "S",
  "Q",
  "R",
];

// Lighter facets face the top-left light source; darker ones sit in shadow.
const FACETS: [Point[], string][] = [
  [["A", "B", "X1"], "fill-white"],
  [["B", "C", "X1"], "fill-aqua-50"],
  [["C", "X3", "X1"], "fill-white"],
  [["C", "D", "X2"], "fill-aqua-50"],
  [["C", "X2", "X3"], "fill-aqua-100"],
  [["D", "E", "X2"], "fill-white"],
  [["E", "F", "X2"], "fill-aqua-100"],
  [["A", "X1", "R"], "fill-aqua-50"],
  [["R", "X1", "X4"], "fill-white"],
  [["X1", "X3", "X4"], "fill-aqua-50"],
  [["X3", "X2", "X5"], "fill-white"],
  [["X2", "F", "X5"], "fill-aqua-100"],
  [["F", "G", "X5"], "fill-aqua-300/60"],
  [["R", "X4", "Q"], "fill-aqua-100"],
  [["X4", "X3", "X6"], "fill-white"],
  [["X3", "X5", "X6"], "fill-aqua-50"],
  [["X5", "G", "H"], "fill-aqua-300/60"],
  [["Q", "X4", "S"], "fill-aqua-50"],
  [["X4", "X6", "V"], "fill-aqua-100"],
  [["X6", "X5", "K"], "fill-aqua-100"],
  [["X4", "V", "S"], "fill-white"],
  [["X5", "H", "K"], "fill-aqua-300/60"],
  [["X6", "V", "W"], "fill-aqua-50"],
  [["X6", "W", "K"], "fill-aqua-100"],
  [["S", "V", "U", "T"], "fill-aqua-100"],
  [["H", "K", "J", "I"], "fill-aqua-300/60"],
];

const points = (names: Point[]) => names.map((n) => P[n]).join(" ");

const TOOTH_WIDTH = 186; // 138..324

/**
 * Faceted tooth with its top-left corner at (x, y), `size` wide (it is about 1.45x as tall).
 * `float` makes it bob gently.
 */
export function CrystalTooth({
  x,
  y,
  size,
  float = false,
}: {
  x: number;
  y: number;
  size: number;
  float?: boolean;
}) {
  const scale = size / TOOTH_WIDTH;
  // Thin strokes stay visible when the tooth is drawn small.
  const facetStroke = Math.max(1.2, 0.9 / scale);
  const outlineStroke = Math.max(2.6, 2 / scale);
  const tooth = (
    <g transform={`translate(${x} ${y}) scale(${scale}) translate(-138 -66)`}>
      {FACETS.map(([names, fill], i) => (
        <polygon
          key={i}
          points={points(names)}
          className={`${fill} stroke-aqua-600/45`}
          strokeWidth={facetStroke}
        />
      ))}
      <polygon
        points={points(OUTLINE)}
        className="stroke-aqua-700"
        strokeWidth={outlineStroke}
      />
      <path d="M166,112 L180,96" className="stroke-white" strokeWidth="5" />
    </g>
  );
  if (!float) return tooth;
  return (
    <g
      className="animate-float"
      style={{ transformBox: "fill-box", transformOrigin: "center" }}
    >
      {tooth}
    </g>
  );
}

// ---------------------------------------------------------------- scene basics

/** Soft circle behind a scene. */
export function Backdrop({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <>
      <circle cx={cx} cy={cy} r={r} className="fill-aqua-50" />
      <circle cx={cx} cy={cy} r={r * 0.8} className="fill-white/70" />
    </>
  );
}

/** Floor line with an optional soft shadow centred at `shadowX`. */
export function Ground({
  x1,
  x2,
  y,
  shadowX,
  shadowWidth = 80,
}: {
  x1: number;
  x2: number;
  y: number;
  shadowX?: number;
  shadowWidth?: number;
}) {
  return (
    <>
      {shadowX !== undefined && (
        <ellipse
          cx={shadowX}
          cy={y}
          rx={shadowWidth}
          ry={6}
          className="fill-ink-200/70"
        />
      )}
      <line
        x1={x1}
        y1={y}
        x2={x2}
        y2={y}
        className="stroke-ink-200"
        strokeWidth="2"
      />
    </>
  );
}

/** A four-point sparkle centred on (x, y). */
export function Sparkle({
  x,
  y,
  size,
}: {
  x: number;
  y: number;
  size: number;
}) {
  const s = size;
  return (
    <path
      className="fill-aqua-400"
      d={`M${x},${y - s} Q${x},${y} ${x + s},${y} Q${x},${y} ${x},${y + s} Q${x},${y} ${x - s},${y} Q${x},${y} ${x},${y - s} Z`}
    />
  );
}

type Tail = { side: "bottom" | "left" | "right"; at: number };

/**
 * White speech bubble at (x, y), `w` wide, with a bold title and an optional second line (or
 * custom children). The tail sits on one side, `at` px from the bubble's top or left edge.
 * `large` uses bigger text, for scenes that are drawn small on screen (like the hero on phones).
 */
export function Bubble({
  x,
  y,
  w,
  h,
  title,
  note,
  tail,
  large = false,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h?: number;
  title?: string;
  note?: string;
  tail?: Tail;
  large?: boolean;
  children?: ReactNode;
}) {
  const height = h ?? (large ? (note ? 66 : 44) : note ? 52 : 36);
  const pad = large ? 16 : 14;
  const titleY = large ? (note ? 28 : 29) : note ? 22 : 23;
  const noteY = large ? 50 : 39;
  const textSize = large ? "text-[17px]" : "text-[13px]";
  let tailPoints = "";
  let seam: [number, number, number, number] | null = null;
  if (tail?.side === "bottom") {
    const tx = x + tail.at;
    tailPoints = `${tx - 8},${y + height} ${tx},${y + height + 14} ${tx + 8},${y + height}`;
    seam = [tx - 7, y + height, tx + 7, y + height];
  } else if (tail?.side === "left") {
    const ty = y + tail.at;
    tailPoints = `${x},${ty - 7} ${x - 13},${ty} ${x},${ty + 7}`;
    seam = [x, ty - 6, x, ty + 6];
  } else if (tail?.side === "right") {
    const ty = y + tail.at;
    tailPoints = `${x + w},${ty - 7} ${x + w + 13},${ty} ${x + w},${ty + 7}`;
    seam = [x + w, ty - 6, x + w, ty + 6];
  }
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={height}
        rx="14"
        className="stroke-ink-200 fill-white"
        strokeWidth="1.5"
      />
      {tail && (
        <polygon
          points={tailPoints}
          className="stroke-ink-200 fill-white"
          strokeWidth="1.5"
        />
      )}
      {seam && (
        <line
          x1={seam[0]}
          y1={seam[1]}
          x2={seam[2]}
          y2={seam[3]}
          className="stroke-white"
          strokeWidth="3"
        />
      )}
      {title && (
        <text
          x={x + pad}
          y={y + titleY}
          className={`fill-ink-900 font-semibold ${textSize}`}
        >
          {title}
        </text>
      )}
      {note && (
        <text x={x + pad} y={y + noteY} className={`fill-ink-600 ${textSize}`}>
          {note}
        </text>
      )}
      {children}
    </g>
  );
}

// ---------------------------------------------------------------- props

/** The DentiVara tooth mark, centred on (x, y), `size` px wide. */
export function ToothGlyph({
  x,
  y,
  size,
  className = "fill-aqua-700",
}: {
  x: number;
  y: number;
  size: number;
  className?: string;
}) {
  const s = size / 32;
  return (
    <path
      transform={`translate(${x - size / 2} ${y - size / 2}) scale(${s})`}
      className={className}
      d="M16 5.2c-2.1-1.5-4.8-1.9-7.1-.9C6.1 5.5 4.6 8.2 5 11.4c.3 2.5 1.3 4.2 1.9 6.7.6 2.5.7 5.4 1.6 8.2.4 1.3 1.3 2 2.3 1.8 1.3-.3 1.7-1.9 2.3-4.2.5-1.9 1.1-3.3 2.9-3.3s2.4 1.4 2.9 3.3c.6 2.3 1 3.9 2.3 4.2 1 .2 1.9-.5 2.3-1.8.9-2.8 1-5.7 1.6-8.2.6-2.5 1.6-4.2 1.9-6.7.4-3.2-1.1-5.9-3.9-7.1-2.3-1-5-.6-7.1.9Z"
    />
  );
}

/** A dental school building with a tooth on the pediment; 140 x 110 at scale 1, top-left at (x, y). */
export function SchoolBuilding({
  x,
  y,
  scale = 1,
}: {
  x: number;
  y: number;
  scale?: number;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      strokeWidth={2 / scale}
    >
      <line x1="70" y1="6" x2="70" y2="-18" className="stroke-ink-900" />
      <path
        d="M70,-18 L92,-12 L70,-6 Z"
        className="fill-aqua-500 stroke-ink-900"
      />
      <rect
        x="10"
        y="44"
        width="120"
        height="58"
        className="stroke-ink-900 fill-white"
      />
      {[22, 48, 80, 106].map((cx) => (
        <rect
          key={cx}
          x={cx}
          y="52"
          width="12"
          height="50"
          rx="2"
          className="fill-aqua-50 stroke-ink-900"
        />
      ))}
      <polygon
        points="0,46 70,6 140,46"
        className="fill-aqua-100 stroke-ink-900"
      />
      <ToothGlyph x={70} y={31} size={18} />
      <rect
        x="0"
        y="102"
        width="140"
        height="9"
        rx="2"
        className="stroke-ink-900 fill-white"
      />
    </g>
  );
}

/** Clipboard with three rows; the first `done` rows are ticked. 120 x 150, top-left at (x, y). */
export function Clipboard({
  x,
  y,
  done = 2,
}: {
  x: number;
  y: number;
  done?: number;
}) {
  return (
    <g transform={`translate(${x} ${y})`} strokeWidth="2">
      <rect
        x="0"
        y="10"
        width="120"
        height="140"
        rx="10"
        className="fill-aqua-100 stroke-ink-900"
      />
      <rect
        x="10"
        y="22"
        width="100"
        height="120"
        rx="6"
        className="stroke-ink-900 fill-white"
      />
      <rect
        x="38"
        y="2"
        width="44"
        height="18"
        rx="5"
        className="fill-aqua-700 stroke-ink-900"
      />
      {[0, 1, 2].map((i) => {
        const ry = 50 + i * 30;
        const checked = i < done;
        return (
          <g key={i}>
            <rect
              x="22"
              y={ry - 9}
              width="18"
              height="18"
              rx="4"
              className={
                checked
                  ? "fill-aqua-600 stroke-aqua-700"
                  : "stroke-ink-300 fill-white"
              }
            />
            {checked && (
              <path
                d={`M26,${ry} l3.5,3.5 l6.5,-7`}
                className="stroke-white"
                strokeWidth="2.4"
              />
            )}
            <line
              x1="48"
              y1={ry - 3}
              x2="96"
              y2={ry - 3}
              className="stroke-ink-300"
              strokeWidth="4"
            />
            <line
              x1="48"
              y1={ry + 6}
              x2="80"
              y2={ry + 6}
              className="stroke-ink-200"
              strokeWidth="3"
            />
          </g>
        );
      })}
    </g>
  );
}

/** Wall calendar with one date ringed; 130 x 130, top-left at (x, y). */
export function Calendar({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeWidth="2">
      <rect
        x="0"
        y="14"
        width="130"
        height="116"
        rx="12"
        className="stroke-ink-900 fill-white"
      />
      <path
        d="M0,44 L0,26 Q0,14 12,14 L118,14 Q130,14 130,26 L130,44 Z"
        className="fill-aqua-700 stroke-ink-900"
      />
      <rect
        x="30"
        y="4"
        width="9"
        height="20"
        rx="4.5"
        className="stroke-ink-900 fill-white"
      />
      <rect
        x="91"
        y="4"
        width="9"
        height="20"
        rx="4.5"
        className="stroke-ink-900 fill-white"
      />
      {Array.from({ length: 4 }, (_, row) =>
        Array.from({ length: 5 }, (_, col) => {
          const target = row === 2 && col === 3;
          return (
            <rect
              key={`${row}-${col}`}
              x={14 + col * 22}
              y={56 + row * 18}
              width="14"
              height="11"
              rx="3"
              className={target ? "fill-coral-500" : "fill-aqua-50"}
              strokeWidth="0"
            />
          );
        }),
      )}
      <circle
        cx="87"
        cy="97.5"
        r="13"
        className="stroke-coral-500"
        strokeWidth="2.5"
      />
    </g>
  );
}

/** Notification bell centred on (x, y). */
export function Bell({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeWidth="2">
      <circle cx="0" cy="0" r="26" className="fill-coral-100" strokeWidth="0" />
      <path
        d="M0,-14 C-9,-14 -12,-6 -12,2 L-15,10 L15,10 L12,2 C12,-6 9,-14 0,-14 Z"
        className="stroke-coral-700 fill-white"
      />
      <circle cx="0" cy="14" r="3" className="fill-coral-700" strokeWidth="0" />
      <path d="M17,-14 q5,5 4,12" className="stroke-coral-700" />
      <path d="M-17,-14 q-5,5 -4,12" className="stroke-coral-700" />
    </g>
  );
}

/** Graduation cap, top-left at (x, y), 60 wide. */
export function GradCap({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeWidth="1.5">
      <path
        d="M14,8 L14,18 C22,24 38,24 46,18 L46,8 Z"
        className="fill-ink-800 stroke-ink-900"
      />
      <polygon
        points="0,6 30,-4 60,6 30,16"
        className="fill-ink-900 stroke-ink-900"
      />
      <path
        d="M30,6 L54,10 L54,26"
        className="stroke-aqua-400"
        strokeWidth="2"
      />
      <circle cx="54" cy="28" r="3" className="fill-aqua-400" strokeWidth="0" />
    </g>
  );
}
