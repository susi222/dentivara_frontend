/**
 * The dataset's International Dentist Program column starts with "Yes - ", "No - ",
 * "Unclear - " or "Not found on official site" (see backend/prisma/data/SOURCES.md).
 * These helpers turn that text into a short status for badges and filters.
 */
export type IdpStatus = "yes" | "no" | "unclear" | "unknown";

export const idpLabels: Record<IdpStatus, string> = {
  yes: "International program",
  no: "No international program",
  unclear: "International program unclear",
  unknown: "International program not listed",
};

export function idpStatus(text: string): IdpStatus {
  if (text.startsWith("Yes")) return "yes";
  if (text.startsWith("No -") || text === "No") return "no";
  if (text.startsWith("Unclear")) return "unclear";
  return "unknown";
}

/** The text after the "Yes - " / "No - " prefix, or the full text when there is none. */
export function idpDetails(text: string): string {
  const match = /^(Yes|No|Unclear) - ([\s\S]+)$/.exec(text);
  return match ? match[2] : text;
}

export type Tuition = { period: string; basis: string; amounts: string[] };

/**
 * Splits the dataset's tuition format "<academic year> | <unit> | <category> $amount | ..."
 * into parts. Returns null for values that do not follow it (e.g. "Not found on official site").
 */
export function parseTuition(text: string): Tuition | null {
  const parts = text.split(" | ").map((part) => part.trim());
  if (parts.length < 3) return null;
  const [period, basis, ...amounts] = parts;
  return { period, basis, amounts };
}

/** Splits "a; b (x; y); c" on semicolons that are not inside parentheses. */
export function splitList(text: string): string[] {
  const items: string[] = [];
  let depth = 0;
  let current = "";
  for (const char of text) {
    if (char === "(") depth++;
    if (char === ")") depth = Math.max(0, depth - 1);
    if (char === ";" && depth === 0) {
      items.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  items.push(current);
  return items.map((item) => item.trim()).filter(Boolean);
}

const UNAVAILABLE =
  /^Not (published|found on official site|stated on official page)/;

/**
 * Values the dataset uses when a school does not publish a field (or the field is empty).
 * The marker may be followed by details: "Not published; Flat-rate fee for the program".
 */
export function isUnavailable(text: string): boolean {
  return text.trim() === "" || UNAVAILABLE.test(text);
}

/**
 * Splits a "not published" value into the words after the marker on its first part
 * ("Not published for the IDP" -> "for the IDP") and any further parts, shown as details.
 */
export function unavailableParts(text: string): {
  note: string;
  details: string[];
} {
  const [first = "", ...details] = splitList(text);
  return { note: first.replace(UNAVAILABLE, "").trim(), details };
}

/** The first part of a value: the short program length shown on cards ("30 months"). */
export function firstPart(text: string): string {
  return splitList(text)[0] ?? "";
}

/** "https://www.dental.example.edu/idp/apply" -> "dental.example.edu". */
export function siteName(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** The https links in a " ; "-separated list of official pages. */
export function pageLinks(text: string): string[] {
  return text.match(/https:\/\/[^\s;]+/g) ?? [];
}

/** "2026-11-20" -> "November 20, 2026"; other text is returned unchanged. */
export function formatDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const date = new Date(Date.UTC(+match[1], +match[2] - 1, +match[3]));
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

/**
 * The first dollar amount in a tuition value, for school cards: "2026-27 tuition; $97,266 per
 * year (years 1 and 2)" -> { amount: "$97,266", note: "per year" }. Returns null when the school
 * does not publish tuition or no amount is given.
 */
export function tuitionHeadline(
  text: string,
): { amount: string; note: string } | null {
  if (isUnavailable(text)) return null;
  for (const part of splitList(text)) {
    const match = /\$[\d,]+(?:\.\d+)?/.exec(part);
    if (!match) continue;
    const note = part
      .slice(match.index + match[0].length)
      .replace(/\([^)]*\)/g, "")
      .replace(/\s+/g, " ")
      .trim();
    return { amount: match[0], note };
  }
  return null;
}

const MINOR_WORDS = new Set(["of", "the", "at", "and", "in", "for", "&"]);

/**
 * Up to four initials for a school's badge: "Boston University" -> "BU",
 * "University of California, Los Angeles" -> "UCLA", "A.T. Still University" -> "ATSU".
 */
export function initials(name: string): string {
  return (
    name
      .replace(/\([^)]*\)/g, " ")
      .split(/[\s,\-–]+/)
      .filter((word) => word && !MINOR_WORDS.has(word.toLowerCase()))
      .flatMap((word) => word.split(".").filter(Boolean))
      // Keep acronyms whole ("UT Health" -> "UTH"); otherwise take the first letter.
      .map((part) => (/^[A-Z]{2,}$/.test(part) ? part : part[0]))
      .filter((char) => /[A-Za-z]/.test(char))
      .join("")
      .toUpperCase()
      .slice(0, 4)
  );
}
