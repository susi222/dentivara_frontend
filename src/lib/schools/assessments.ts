import type { GuideId } from "@/content/interview-prep";
import { splitList } from "./format";

/** One assessment a school says it uses, with the published words it was found in. */
export type SchoolAssessment = {
  kind: GuideId;
  /** "Possible manikin bench test": the school may or may not hold it. */
  possible: boolean;
  /** The requirement item it came from, e.g. "Interview and bench skill test". */
  source: string;
};

/** The kinds read from "Other" requirements; written tests have their own reader below. */
type OtherKind = Exclude<GuideId, "written-test">;

const PATTERNS: Record<OtherKind, RegExp> = {
  // "Kira Talent video interview" is Kira, so Kira's own wording is removed before this check.
  interview: /\binterview|\bMMI\b|candidate day/i,
  "bench-test":
    /\bbench\b|\bskills? (?:test|assessment)|practical dental exam|hand[- ]skills|psychomotor|manikin/i,
  kira: /\bkira\b/i,
  casper: /\bcasper\b/i,
};

const ORDER: OtherKind[] = ["interview", "bench-test", "kira", "casper"];

/**
 * Reads a school's published "Other" requirements for the interview, bench test, Kira and
 * Casper. Only what the school states is returned; an empty list means it publishes none of
 * these (not that it has none).
 */
export function schoolAssessments(
  otherRequirements: string,
): SchoolAssessment[] {
  const found = new Map<OtherKind, SchoolAssessment>();
  for (const raw of splitList(otherRequirements)) {
    const item = raw.trim();
    if (!item) continue;
    const possible = /\b(?:possible|possibly|may)\b/i.test(item);
    for (const kind of ORDER) {
      const text =
        kind === "interview"
          ? item.replace(/kira[\w\s]*?interview/gi, "")
          : item;
      if (!found.has(kind) && PATTERNS[kind].test(text)) {
        found.set(kind, { kind, possible, source: item });
      }
    }
  }
  return ORDER.flatMap((kind) => found.get(kind) ?? []);
}

/** A written test a school mentions, e.g. the ADAT. */
export type WrittenTest = {
  name: "ADAT" | "DAT" | "Written exam" | "Assessment exam";
  /** What the school says about it; null when it doesn't say. */
  status:
    | "Required"
    | "Recommended"
    | "Optional"
    | "Not required"
    | "Format not published"
    | null;
  /** The requirement item it came from, e.g. "ADAT optional". */
  source: string;
};

const WRITTEN: { name: WrittenTest["name"]; pattern: RegExp }[] = [
  // Case-sensitive, so words like "data" don't match.
  { name: "ADAT", pattern: /\bADAT\b/ },
  { name: "DAT", pattern: /\bDAT\b/ },
  { name: "Written exam", pattern: /\bwritten (?:test|exam)/i },
  // "Interview + assessment exam": the school doesn't say whether it's written or hands-on.
  { name: "Assessment exam", pattern: /\bassessment exam/i },
];

function writtenStatus(
  name: WrittenTest["name"],
  item: string,
): WrittenTest["status"] {
  if (/\brecommended\b/i.test(item)) return "Recommended";
  if (/\bnot required\b/i.test(item)) return "Not required";
  if (/\boptional\b/i.test(item)) return "Optional";
  if (/\brequired\b/i.test(item)) return "Required";
  return name === "Assessment exam" ? "Format not published" : null;
}

/**
 * The written tests a school mentions in its board exam and "Other" requirements: the ADAT,
 * the DAT, or a written or assessment exam, with what the school says about each. Board exams
 * (INBDE, NBDE) and TOEFL are covered elsewhere and not returned.
 */
export function writtenTests(...fields: string[]): WrittenTest[] {
  const found = new Map<WrittenTest["name"], WrittenTest>();
  for (const field of fields) {
    for (const raw of splitList(field)) {
      const item = raw.trim();
      for (const { name, pattern } of WRITTEN) {
        if (item && !found.has(name) && pattern.test(item)) {
          found.set(name, {
            name,
            status: writtenStatus(name, item),
            source: item,
          });
        }
      }
    }
  }
  return WRITTEN.flatMap(({ name }) => found.get(name) ?? []);
}
