const SCHOOL_OF_DENTISTRY =
  /,?\s*(?:-\s*)?\b(?:School|College) of (?:Dentistry|Dental Medicine)(?: and Oral Health| & Dental Clinics)?/;

/**
 * A school's name without the words nearly every school shares, for tight spaces where the full
 * name would be cut off before the part that tells schools apart:
 * "University of Michigan School of Dentistry" becomes "U. of Michigan".
 */
export function shortSchoolName(name: string): string {
  const short = name
    .replace(SCHOOL_OF_DENTISTRY, "")
    .replace(/^The /, "")
    .replace(/^University of /, "U. of ")
    .trim();
  return short || name;
}
