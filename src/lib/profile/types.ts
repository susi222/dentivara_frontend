/**
 * Shapes returned by the profile, applications and readiness endpoints
 * (backend/src/routes/profile.ts and applications.ts), and labels for their choices.
 */
import type { SchoolSummary } from "@/lib/schools/types";

export type ExamStatus = "not_started" | "preparing" | "scheduled" | "done";
export type EvaluationStatus = "not_started" | "in_progress" | "completed";
/** U.S. time zones (plus Atlantic for Puerto Rico), or outside the U.S. */
export type TimeZone =
  "ET" | "CT" | "MT" | "PT" | "AKT" | "HT" | "AT" | "outside";
export type DocumentStatus = "not_started" | "drafting" | "reviewed";
export type Gender = "female" | "male" | "non_binary" | "prefer_not_to_say";
export type Decision = "accepted" | "rejected" | "waitlisted";

export type Profile = {
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  state: string | null;
  timeZone: TimeZone | null;
  gender: Gender | null;
  inbdeStatus: ExamStatus;
  nbdePassed: boolean;
  datPassed: boolean;
  toeflStatus: ExamStatus;
  toeflIbtScore: number | null;
  toeflBandScore: number | null;
  eceStatus: EvaluationStatus;
  eceGpa: number | null;
  wesStatus: EvaluationStatus;
  wesGpa: number | null;
  resumeStatus: DocumentStatus;
  sopStatus: DocumentStatus;
  lettersCount: number;
  /** Yes/no only: the DENTPIN and CAAPID numbers themselves are never stored. */
  dentpinObtained: boolean;
  caapidAccountCreated: boolean;
  caapidBoard: boolean;
  caapidToefl: boolean;
  caapidCredential: boolean;
  caapidDocuments: boolean;
};

/** Every profile field except the email, which is changed elsewhere. */
export type ProfileUpdate = Partial<Omit<Profile, "email">>;

export type StepState = "done" | "in_progress" | "todo" | "not_met";

export type ReadinessStep = {
  key: string;
  label: string;
  group: "preparation" | "application";
  weight: number;
  earned: number;
  state: StepState;
  note: string | null;
};

export type Readiness = {
  percent: number;
  steps: ReadinessStep[];
  nextStep: string | null;
  decision: Decision | null;
};

export type ApplicationSteps = {
  submitted: boolean;
  invited: boolean;
  interviewPrep: boolean;
  mockInterview: boolean;
  benchPrep: boolean;
  benchMock: boolean;
  interviewAttended: boolean;
  /** This school has no bench test, so its bench steps are left out. */
  noBenchTest: boolean;
  decision: Decision | null;
};

export type ApplicationStepKey = Exclude<keyof ApplicationSteps, "decision">;

export type Application = {
  school: SchoolSummary;
  application: ApplicationSteps;
  readiness: Readiness;
};

export const EXAM_STATUS_LABELS: Record<ExamStatus, string> = {
  not_started: "Not started",
  preparing: "Preparing",
  scheduled: "Exam scheduled",
  done: "Passed / taken",
};

export const EVALUATION_STATUS_LABELS: Record<EvaluationStatus, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  completed: "Completed",
};

export const DOCUMENT_STATUS_LABELS: Record<DocumentStatus, string> = {
  not_started: "Not started",
  drafting: "Drafting",
  reviewed: "Reviewed and final",
};

export const GENDER_LABELS: Record<Gender, string> = {
  female: "Female",
  male: "Male",
  non_binary: "Non-binary",
  prefer_not_to_say: "Prefer not to say",
};

export const DECISION_LABELS: Record<Decision, string> = {
  accepted: "Accepted",
  waitlisted: "Waitlisted",
  rejected: "Not accepted",
};

/** Same list as the backend (backend/src/profile/schema.ts). */
export const STATE_OPTIONS = [
  "Alabama",
  "Alaska",
  "Arizona",
  "Arkansas",
  "California",
  "Colorado",
  "Connecticut",
  "Delaware",
  "District of Columbia",
  "Florida",
  "Georgia",
  "Hawaii",
  "Idaho",
  "Illinois",
  "Indiana",
  "Iowa",
  "Kansas",
  "Kentucky",
  "Louisiana",
  "Maine",
  "Maryland",
  "Massachusetts",
  "Michigan",
  "Minnesota",
  "Mississippi",
  "Missouri",
  "Montana",
  "Nebraska",
  "Nevada",
  "New Hampshire",
  "New Jersey",
  "New Mexico",
  "New York",
  "North Carolina",
  "North Dakota",
  "Ohio",
  "Oklahoma",
  "Oregon",
  "Pennsylvania",
  "Puerto Rico",
  "Rhode Island",
  "South Carolina",
  "South Dakota",
  "Tennessee",
  "Texas",
  "Utah",
  "Vermont",
  "Virginia",
  "Washington",
  "West Virginia",
  "Wisconsin",
  "Wyoming",
  "Outside the U.S.",
] as const;

export const TIME_ZONE_LABELS: Record<TimeZone, string> = {
  ET: "Eastern Time (ET)",
  CT: "Central Time (CT)",
  MT: "Mountain Time (MT)",
  PT: "Pacific Time (PT)",
  AKT: "Alaska Time (AKT)",
  HT: "Hawaii-Aleutian Time (HT)",
  AT: "Atlantic Time (AT)",
  outside: "Outside the U.S.",
};

/**
 * The time zone suggested for each state of residence: the zone most of the state uses (a few
 * states span two zones, e.g. most of Texas is Central and most of Florida is Eastern).
 */
export const STATE_TIME_ZONE: Record<(typeof STATE_OPTIONS)[number], TimeZone> =
  {
    Alabama: "CT",
    Alaska: "AKT",
    Arizona: "MT",
    Arkansas: "CT",
    California: "PT",
    Colorado: "MT",
    Connecticut: "ET",
    Delaware: "ET",
    "District of Columbia": "ET",
    Florida: "ET",
    Georgia: "ET",
    Hawaii: "HT",
    Idaho: "MT",
    Illinois: "CT",
    Indiana: "ET",
    Iowa: "CT",
    Kansas: "CT",
    Kentucky: "ET",
    Louisiana: "CT",
    Maine: "ET",
    Maryland: "ET",
    Massachusetts: "ET",
    Michigan: "ET",
    Minnesota: "CT",
    Mississippi: "CT",
    Missouri: "CT",
    Montana: "MT",
    Nebraska: "CT",
    Nevada: "PT",
    "New Hampshire": "ET",
    "New Jersey": "ET",
    "New Mexico": "MT",
    "New York": "ET",
    "North Carolina": "ET",
    "North Dakota": "CT",
    Ohio: "ET",
    Oklahoma: "CT",
    Oregon: "PT",
    Pennsylvania: "ET",
    "Puerto Rico": "AT",
    "Rhode Island": "ET",
    "South Carolina": "ET",
    "South Dakota": "CT",
    Tennessee: "CT",
    Texas: "CT",
    Utah: "MT",
    Vermont: "ET",
    Virginia: "ET",
    Washington: "PT",
    "West Virginia": "ET",
    Wisconsin: "CT",
    Wyoming: "MT",
    "Outside the U.S.": "outside",
  };
