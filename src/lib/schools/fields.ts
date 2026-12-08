import type { SchoolDetail } from "./types";

/**
 * The attributes shown for a school. The comparison table shows every field in this order;
 * the details page groups the same fields into sections.
 */
export type FieldKey =
  | "location"
  | "programType"
  | "programDuration"
  | "tuitionFees"
  | "applicationDeadline"
  | "admissionRequirements"
  | "boardExam"
  | "toeflMinimum"
  | "lettersOfRecommendation"
  | "credentialEvaluation"
  | "whoCanApply"
  | "otherRequirements"
  | "internationalDentistProgram"
  | "officialWebsite";

export const fieldLabels: Record<FieldKey, string> = {
  location: "Location",
  programType: "Program type",
  programDuration: "Program duration",
  tuitionFees: "Tuition fees",
  applicationDeadline: "Application deadline",
  admissionRequirements: "Admission requirements",
  boardExam: "Board exam",
  toeflMinimum: "TOEFL (English test)",
  lettersOfRecommendation: "Letters of recommendation",
  credentialEvaluation: "Credential evaluation",
  whoCanApply: "Who can apply",
  otherRequirements: "Other requirements",
  internationalDentistProgram: "International Dentist Program",
  officialWebsite: "Official website",
};

/** The admission requirements, one field each (IDP data). */
export const requirementKeys = [
  "boardExam",
  "toeflMinimum",
  "lettersOfRecommendation",
  "credentialEvaluation",
  "whoCanApply",
  "otherRequirements",
] as const satisfies readonly FieldKey[];

/** True when the school's data includes the separate IDP requirement fields. */
export function hasIdpDetails(school: SchoolDetail): boolean {
  return requirementKeys.some((key) => Boolean(school[key]));
}

/** Fields for the comparison table: requirements split into rows when the data has them. */
export function comparisonFields(
  schools: SchoolDetail[],
): { key: FieldKey; label: string }[] {
  const split = schools.length > 0 && schools.every(hasIdpDetails);
  const keys: FieldKey[] = [
    "location",
    "programType",
    "programDuration",
    "tuitionFees",
    "applicationDeadline",
    ...(split ? requirementKeys : (["admissionRequirements"] as const)),
    "internationalDentistProgram",
    "officialWebsite",
  ];
  return keys.map((key) => ({ key, label: fieldLabels[key] }));
}

export function fieldText(school: SchoolDetail, key: FieldKey): string {
  return key === "location"
    ? `${school.city}, ${school.state}`
    : String(school[key] ?? "");
}
