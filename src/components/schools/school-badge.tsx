import { initials } from "@/lib/schools/format";

// Initials colours, picked from the school's slug so each school keeps the same one.
const BADGE_COLORS = [
  "bg-aqua-700",
  "bg-ink-800",
  "bg-aqua-600",
  "bg-ink-700",
  "bg-[#3d6b5f]",
];

function badgeColor(slug: string): string {
  let hash = 0;
  for (const char of slug) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return BADGE_COLORS[hash % BADGE_COLORS.length];
}

const sizes = {
  md: { box: "size-11 rounded-lg p-1", text: ["text-sm", "text-[11px]"] },
  lg: { box: "size-16 rounded-xl p-1.5", text: ["text-xl", "text-base"] },
} as const;

/**
 * The university's initials on a coloured tile. School logos are not shown: they are the
 * universities' trademarks and we have no permission to use them (see the legal guide).
 * Decorative: the school's name is always shown next to it.
 */
export function SchoolBadge({
  slug,
  university,
  size = "md",
}: {
  slug: string;
  university: string;
  size?: keyof typeof sizes;
}) {
  const s = sizes[size];
  const text = initials(university);
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center font-bold tracking-tight text-white ${s.box} ${badgeColor(slug)} ${
        text.length > 3 ? s.text[1] : s.text[0]
      }`}
    >
      {text}
    </span>
  );
}
