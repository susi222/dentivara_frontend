/**
 * Shapes of the school data returned by the backend API
 * (GET /api/schools and GET /api/schools/:slug in backend/src/routes/schools.ts).
 */
export type ProgramType = "DDS" | "DMD";

/** One school in the list: the fields shown on school cards. */
export type SchoolSummary = {
  slug: string;
  name: string;
  university: string;
  city: string;
  state: string;
  programType: ProgramType;
  programDuration: string;
  /** Free text, e.g. "2026-27 tuition; $108,786 per year" or "Not published". */
  tuitionFees: string;
  internationalDentistProgram: string;
  /** International dentist program name; empty when the data has none. */
  programName: string;
  /** "Yes" / "No" / "Not published": accepts international applicants (visa holders). */
  acceptsInternational: string;
  /** "2027-01-29", "--07-31" (yearly) or "": see lib/schools/deadline.ts. */
  deadlineDate: string;
  /**
   * Which class that deadline is for, as the school states it: "July 2027", "spring 2028", or
   * for a yearly date "the following May". Empty (or missing, from an older server) when unknown.
   */
  classStart?: string;
  /**
   * "; "-separated abbreviations the school is known by, e.g. "UB; UBSDM; SUNY Buffalo".
   * The first is shown on its badge; search matches all of them.
   */
  abbreviations: string;
  /**
   * True on the Free plan for a school beyond its first 5: only the name and place are sent;
   * the other fields are empty until the user upgrades.
   */
  locked?: boolean;
};

/** Every dataset field, used by the details page and the comparison. */
export type SchoolDetail = SchoolSummary & {
  applicationDeadline: string;
  admissionRequirements: string;
  officialWebsite: string;
} & IdpDetails;

/**
 * International dentist (IDP / advanced standing) program details. Empty strings when the
 * dataset row does not provide them.
 */
export type IdpDetails = {
  zipCode: string;
  address: string;
  programName: string;
  boardExam: string;
  toeflMinimum: string;
  lettersOfRecommendation: string;
  credentialEvaluation: string;
  whoCanApply: string;
  otherRequirements: string;
  /** Every official page the values came from, separated by " ; ". */
  officialProgramPage: string;
  howChecked: string;
  /** ISO date, e.g. 2026-11-20. */
  lastChecked: string;
};
