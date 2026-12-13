/**
 * Landing-page illustrations in one style: faceted crystal teeth, speech bubbles, sparkles and
 * simple line-art props. All are decorative (aria-hidden); the same message is in the page copy.
 */
import type { ReactNode } from "react";
import {
  Backdrop,
  Bell,
  Bubble,
  Calendar,
  Clipboard,
  CrystalTooth,
  GradCap,
  Ground,
  SchoolBuilding,
  SKIN,
  Sparkle,
  ToothGlyph,
} from "./illustration-kit";

function Scene({
  viewBox,
  children,
}: {
  viewBox: string;
  children: ReactNode;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox={viewBox}
      className="h-auto w-full overflow-visible"
      fill="none"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {children}
    </svg>
  );
}

/** Hero: crystal tooth, a dentist planning at a laptop, bubbles and a checklist card. */
export function DentalIllustration() {
  return (
    <div className="animate-fade-up relative mx-auto w-full max-w-xl [animation-delay:150ms]">
      <Scene viewBox="0 0 520 420">
        <Backdrop cx={262} cy={214} r={188} />
        <Ground x1={24} x2={508} y={392} shadowX={240} shadowWidth={120} />

        <CrystalTooth x={148} y={92} size={186} float />

        {/* Checklist card with a dotted trail to the tooth */}
        <g className="animate-float" style={{ animationDelay: "-2s" }}>
          <rect
            x="34"
            y="148"
            width="72"
            height="72"
            rx="16"
            className="fill-aqua-100 stroke-aqua-300"
            strokeWidth="1.5"
          />
          <rect
            x="52"
            y="164"
            width="36"
            height="42"
            rx="5"
            className="stroke-aqua-700 fill-white"
            strokeWidth="2"
          />
          <path
            d="M59,178 l3,3 l6,-6"
            className="stroke-aqua-600"
            strokeWidth="2.2"
          />
          <line
            x1="72"
            y1="178"
            x2="81"
            y2="178"
            className="stroke-ink-300"
            strokeWidth="2.2"
          />
          <path
            d="M59,192 l3,3 l6,-6"
            className="stroke-aqua-600"
            strokeWidth="2.2"
          />
          <line
            x1="72"
            y1="192"
            x2="81"
            y2="192"
            className="stroke-ink-300"
            strokeWidth="2.2"
          />
        </g>
        <path
          d="M108,206 C128,214 136,228 146,238"
          className="stroke-aqua-500"
          strokeWidth="2"
          strokeDasharray="2 6"
        />

        <Bubble
          x={0}
          y={258}
          w={146}
          title="Track every"
          note="deadline"
          tail={{ side: "right", at: 33 }}
          large
        />
        <Bubble
          x={310}
          y={78}
          w={204}
          title="Your path to a"
          note="U.S. dental school"
          tail={{ side: "bottom", at: 116 }}
          large
        />

        {/* Dentist at a desk with a laptop, facing the tooth */}
        <g>
          <rect
            x="474"
            y="244"
            width="12"
            height="90"
            rx="5"
            className="fill-ink-200 stroke-ink-900"
            strokeWidth="2"
          />
          <path
            d="M430,256 C430,240 442,236 455,236 C469,236 480,242 482,256 L486,330 L426,330 Z"
            className="fill-aqua-600 stroke-ink-900"
            strokeWidth="2"
          />
          <path
            d="M447,237 L455,249 L463,237"
            className="stroke-white"
            strokeWidth="2"
          />
          <rect
            x="450"
            y="226"
            width="10"
            height="12"
            rx="3"
            className={`${SKIN} stroke-ink-900`}
            strokeWidth="2"
          />
          <circle
            cx="455"
            cy="212"
            r="17"
            className={`${SKIN} stroke-ink-900`}
            strokeWidth="2"
          />
          <path
            d="M439,208 C438,192 450,185 461,187 C474,189 477,203 474,215 C472,222 468,226 465,228 L464,212 C459,204 449,202 439,208 Z"
            className="fill-ink-900 stroke-ink-900"
            strokeWidth="2"
          />
          <circle cx="444" cy="213" r="1.6" className="fill-ink-900" />
          <path
            d="M442,254 C434,278 424,294 404,306"
            className="stroke-ink-900"
            strokeWidth="14"
          />
          <path
            d="M442,254 C434,278 424,294 404,306"
            className="stroke-aqua-600"
            strokeWidth="10"
          />
          <circle
            cx="401"
            cy="308"
            r="5.5"
            className={`${SKIN} stroke-ink-900`}
            strokeWidth="2"
          />
          <path
            d="M368,322 L356,270 L404,270 L414,322 Z"
            className="fill-aqua-100 stroke-ink-900"
            strokeWidth="2"
          />
          <ToothGlyph x={385} y={296} size={20} />
          <path
            d="M356,322 L430,322 L426,330 L360,330 Z"
            className="stroke-ink-900 fill-white"
            strokeWidth="2"
          />
          <rect
            x="330"
            y="328"
            width="182"
            height="9"
            rx="3"
            className="stroke-ink-900 fill-white"
            strokeWidth="2"
          />
          <line
            x1="346"
            y1="337"
            x2="346"
            y2="392"
            className="stroke-ink-900"
            strokeWidth="2.5"
          />
          <line
            x1="496"
            y1="337"
            x2="496"
            y2="392"
            className="stroke-ink-900"
            strokeWidth="2.5"
          />
          <path
            d="M342,328 L346,310 L360,310 L364,328 Z"
            className="stroke-ink-900 fill-white"
            strokeWidth="2"
          />
          <path
            d="M353,310 C350,296 340,292 334,294 C338,302 344,308 353,310 Z"
            className="fill-aqua-500 stroke-ink-900"
            strokeWidth="1.5"
          />
          <path
            d="M353,310 C356,294 366,290 372,292 C368,302 362,308 353,310 Z"
            className="fill-aqua-400 stroke-ink-900"
            strokeWidth="1.5"
          />
        </g>

        <Sparkle x={128} y={70} size={9} />
        <Sparkle x={344} y={60} size={6} />
        <Sparkle x={358} y={200} size={7} />
        <Sparkle x={92} y={352} size={5} />
      </Scene>
    </div>
  );
}

/** Who we help: from a dental degree abroad to a U.S. dental school. */
export function JourneyIllustration() {
  return (
    <Scene viewBox="0 0 360 250">
      <Backdrop cx={180} cy={128} r={115} />
      <Ground x1={24} x2={340} y={214} shadowX={180} shadowWidth={120} />

      {/* Globe */}
      <g strokeWidth="2">
        <circle
          cx="95"
          cy="160"
          r="52"
          className="fill-aqua-100 stroke-ink-900"
        />
        <path
          d="M62,130 C74,126 84,134 80,146 C76,156 64,152 58,160 C54,150 54,138 62,130 Z"
          className="fill-aqua-400 stroke-aqua-700"
          strokeWidth="1.5"
        />
        <path
          d="M104,124 C118,122 132,132 134,146 C126,150 120,144 112,148 C104,152 100,142 104,124 Z"
          className="fill-aqua-400 stroke-aqua-700"
          strokeWidth="1.5"
        />
        <path
          d="M86,178 C98,172 112,178 114,192 C106,204 92,206 84,198 C80,190 80,184 86,178 Z"
          className="fill-aqua-400 stroke-aqua-700"
          strokeWidth="1.5"
        />
        <ellipse
          cx="95"
          cy="160"
          rx="22"
          ry="52"
          className="stroke-aqua-600/50"
          strokeWidth="1.2"
        />
        <line
          x1="43"
          y1="160"
          x2="147"
          y2="160"
          className="stroke-aqua-600/50"
          strokeWidth="1.2"
        />
        <circle cx="95" cy="160" r="52" className="stroke-ink-900" />
      </g>

      {/* Flight path and plane */}
      <path
        d="M118,110 C148,36 232,32 266,82"
        className="stroke-aqua-600"
        strokeWidth="2"
        strokeDasharray="3 7"
      />
      <g transform="translate(190 46) rotate(8)" strokeWidth="1.8">
        <path
          d="M-16,0 L14,-2 C19,-2 19,3 14,3 L-16,2 Z"
          className="stroke-ink-900 fill-white"
        />
        <path
          d="M-2,0 L-10,-12 L-5,-12 L6,0 Z"
          className="fill-aqua-500 stroke-ink-900"
        />
        <path
          d="M-2,2 L-10,13 L-5,13 L6,2 Z"
          className="fill-aqua-500 stroke-ink-900"
        />
        <path
          d="M-14,0 L-18,-7 L-14,-7 L-9,0 Z"
          className="fill-aqua-500 stroke-ink-900"
        />
      </g>

      <SchoolBuilding x={206} y={108} scale={0.95} />
      <CrystalTooth x={156} y={164} size={34} float />

      <Bubble
        x={14}
        y={42}
        w={116}
        title="Trained abroad"
        tail={{ side: "bottom", at: 74 }}
      />
      <Bubble
        x={210}
        y={14}
        w={142}
        title="Advanced standing"
        note="in the U.S."
        tail={{ side: "bottom", at: 64 }}
      />

      <Sparkle x={160} y={110} size={6} />
      <Sparkle x={330} y={110} size={7} />
      <Sparkle x={36} y={120} size={5} />
    </Scene>
  );
}

/** Step 1: a profile card with exams and documents. */
export function ProfileIllustration() {
  return (
    <Scene viewBox="0 0 320 220">
      <Backdrop cx={160} cy={112} r={100} />
      <Ground x1={30} x2={290} y={200} shadowX={150} shadowWidth={90} />

      <g transform="translate(70 62)" strokeWidth="2">
        <rect
          x="0"
          y="0"
          width="150"
          height="110"
          rx="12"
          className="stroke-ink-900 fill-white"
        />
        <rect
          x="14"
          y="16"
          width="44"
          height="44"
          rx="10"
          className="fill-aqua-100 stroke-aqua-300"
          strokeWidth="1.5"
        />
        <path
          d="M22,60 C22,48 29,45 36,45 C43,45 50,48 50,60 Z"
          className="fill-aqua-600 stroke-ink-900"
          strokeWidth="1.5"
        />
        <circle
          cx="36"
          cy="36"
          r="8"
          className={`${SKIN} stroke-ink-900`}
          strokeWidth="1.5"
        />
        <rect
          x="68"
          y="22"
          width="60"
          height="8"
          rx="4"
          className="fill-ink-900"
          strokeWidth="0"
        />
        <rect
          x="68"
          y="36"
          width="42"
          height="6"
          rx="3"
          className="fill-ink-200"
          strokeWidth="0"
        />
        <rect
          x="68"
          y="48"
          width="50"
          height="6"
          rx="3"
          className="fill-ink-200"
          strokeWidth="0"
        />
        {[
          { x: 14, w: 46, label: "TOEFL" },
          { x: 66, w: 30, label: "CV" },
          { x: 102, w: 44, label: "INBDE" },
        ].map((chip) => (
          <g key={chip.label}>
            <rect
              x={chip.x}
              y="76"
              width={chip.w}
              height="20"
              rx="10"
              className="fill-aqua-50 stroke-aqua-300"
              strokeWidth="1.2"
            />
            <text
              x={chip.x + chip.w / 2}
              y="90"
              textAnchor="middle"
              className="fill-aqua-700 text-[10px] font-semibold"
            >
              {chip.label}
            </text>
          </g>
        ))}
      </g>
      <GradCap x={76} y={74} />

      {/* Pencil */}
      <g transform="translate(234 100) rotate(-20)" strokeWidth="1.8">
        <rect
          x="0"
          y="0"
          width="12"
          height="70"
          rx="2"
          className="stroke-ink-900 fill-amber-300"
        />
        <polygon
          points="0,70 6,84 12,70"
          className={`${SKIN} stroke-ink-900`}
        />
        <rect
          x="0"
          y="-9"
          width="12"
          height="9"
          rx="2"
          className="fill-coral-100 stroke-ink-900"
        />
      </g>

      <CrystalTooth x={26} y={128} size={44} float />
      <Bubble
        x={188}
        y={18}
        w={112}
        title="Profile ready"
        tail={{ side: "bottom", at: 28 }}
      />

      <Sparkle x={56} y={56} size={7} />
      <Sparkle x={286} y={150} size={6} />
    </Scene>
  );
}

/** Step 2: a readiness checklist next to a crystal tooth. */
export function ChecklistIllustration() {
  return (
    <Scene viewBox="0 0 320 220">
      <Backdrop cx={160} cy={112} r={100} />
      <Ground x1={30} x2={290} y={200} shadowX={190} shadowWidth={100} />

      <Clipboard x={104} y={44} done={2} />
      <CrystalTooth x={236} y={96} size={66} float />
      <Bubble
        x={12}
        y={66}
        w={96}
        title="Next 3"
        note="actions"
        tail={{ side: "right", at: 26 }}
      />

      <Sparkle x={244} y={60} size={8} />
      <Sparkle x={60} y={166} size={6} />
      <Sparkle x={292} y={86} size={5} />
    </Scene>
  );
}

/**
 * Step 3: shortlisting a dental school, checked against official sources. Laid out so nothing
 * overlaps: the school on the left with a "verified" badge on its corner, the magnifier on its
 * own to the right, and the bubble pointing down at the magnifier.
 */
export function ShortlistIllustration() {
  return (
    <Scene viewBox="0 0 320 220">
      <Backdrop cx={150} cy={112} r={100} />
      <Ground x1={20} x2={300} y={200} shadowX={140} shadowWidth={100} />

      {/* School: x 58-205, roof corner at (205, 126) */}
      <SchoolBuilding x={58} y={78} scale={1.05} />

      {/* Verified badge on the roof's right corner */}
      <g transform="translate(200 112)" strokeWidth="2">
        <circle cx="0" cy="0" r="14" className="fill-aqua-600 stroke-ink-900" />
        <path
          d="M-5,0 l3.5,3.5 l7,-8"
          className="stroke-white"
          strokeWidth="2.6"
        />
      </g>

      {/* Magnifying glass, clear of the school */}
      <g strokeWidth="3">
        <line
          x1="268"
          y1="160"
          x2="290"
          y2="184"
          className="stroke-ink-900"
          strokeWidth="7"
        />
        <line
          x1="268"
          y1="160"
          x2="290"
          y2="184"
          className="stroke-aqua-600"
          strokeWidth="4"
        />
        <circle
          cx="252"
          cy="142"
          r="24"
          className="stroke-ink-900 fill-white"
        />
        <path
          d="M239,133 q6,-8 15,-8"
          className="stroke-aqua-400"
          strokeWidth="3"
        />
      </g>

      <CrystalTooth x={14} y={142} size={36} float />
      <Bubble
        x={186}
        y={30}
        w={128}
        title="Official source"
        note="date last checked"
        tail={{ side: "bottom", at: 66 }}
      />

      <Sparkle x={40} y={74} size={7} />
      <Sparkle x={304} y={118} size={5} />
    </Scene>
  );
}

/** Step 4: tracking deadlines on a calendar with reminders. */
export function TrackerIllustration() {
  return (
    <Scene viewBox="0 0 320 220">
      <Backdrop cx={160} cy={112} r={100} />
      <Ground x1={30} x2={290} y={200} shadowX={140} shadowWidth={90} />

      {/* Calendar x 60-190; the bell and bubble sit clear of it on the right. */}
      <Calendar x={60} y={58} />
      <Bell x={244} y={70} />
      <CrystalTooth x={10} y={128} size={40} float />
      <Bubble
        x={208}
        y={122}
        w={102}
        title="Deadline"
        note="in 30 days"
        tail={{ side: "left", at: 18 }}
      />

      <Sparkle x={42} y={64} size={7} />
      <Sparkle x={296} y={34} size={5} />
      <Sparkle x={226} y={194} size={5} />
    </Scene>
  );
}

/** FAQ: a crystal tooth with question and typing bubbles. */
export function QuestionsIllustration() {
  return (
    <Scene viewBox="0 0 300 230">
      <Backdrop cx={150} cy={118} r={100} />
      <Ground x1={30} x2={270} y={210} shadowX={150} shadowWidth={70} />

      <CrystalTooth x={96} y={50} size={108} float />

      <Bubble x={198} y={28} w={62} h={54} tail={{ side: "left", at: 34 }}>
        <text
          x="229"
          y="66"
          textAnchor="middle"
          className="fill-aqua-700 text-[30px] font-bold"
        >
          ?
        </text>
      </Bubble>
      <Bubble x={22} y={104} w={62} h={34} tail={{ side: "right", at: 17 }}>
        {[38, 53, 68].map((cx) => (
          <circle key={cx} cx={cx} cy="121" r="4" className="fill-aqua-500" />
        ))}
      </Bubble>

      <Sparkle x={70} y={60} size={8} />
      <Sparkle x={262} y={150} size={6} />
      <Sparkle x={210} y={110} size={4} />
    </Scene>
  );
}

/** A lone crystal tooth, for decorating dark banners. */
export function CrystalToothDecoration() {
  return (
    <Scene viewBox="0 0 186 270">
      <CrystalTooth x={0} y={0} size={186} />
    </Scene>
  );
}
