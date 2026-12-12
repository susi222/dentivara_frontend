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

// Text sizes for badges of up to 3 letters, 4 letters and 5 letters.
const sizes = {
  md: {
    box: "size-11 rounded-lg p-1",
    text: ["text-sm", "text-[11px]", "text-[9px]"],
  },
  lg: {
    box: "size-16 rounded-xl p-1.5",
    text: ["text-xl", "text-base", "text-sm"],
  },
} as const;

/**
 * The school's abbreviation on a coloured tile: the first of its known abbreviations ("UCSF",
 * "NYU", "Penn"), or the university's initials when it has none. School logos are not shown: they are the
 * universities' trademarks and we have no permission to use them (see the legal guide).
 * Decorative: the school's name is always shown next to it.
 */
export function SchoolBadge({
  slug,
  university,
  abbreviations = "",
  size = "md",
}: {
  slug: string;
  university: string;
  abbreviations?: string;
  size?: keyof typeof sizes;
}) {
  const s = sizes[size];
  const text = abbreviations.split(";")[0].trim() || initials(university);
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center font-bold tracking-tight text-white ${s.box} ${badgeColor(slug)} ${
        s.text[Math.min(Math.max(text.length - 3, 0), 2)]
      }`}
    >
      {text}
    </span>
  );
}
