/**
 * The Interview Prep checklists' names and ids only: what the checklist page needs. The paid
 * practice material (questions, answer methods, guides) is in interview-prep.ts, which the
 * checklist must not import, so that material isn't sent to Free users' browsers.
 */

export type GuideId =
  "interview" | "bench-test" | "kira" | "casper" | "written-test";

export type QuestionTypeId =
  | "personal"
  | "behavioural"
  | "situational"
  | "clinical"
  | "policy"
  | "your-questions";

/**
 * The interview checklist: the six question types. The ids must match QUESTION_TYPE_IDS in
 * backend/src/interview/types.ts, and the names QUESTION_TYPES in interview-prep.ts.
 */
export const QUESTION_TYPE_ITEMS: readonly {
  id: QuestionTypeId;
  name: string;
}[] = [
  { id: "personal", name: "Personal and motivation" },
  { id: "behavioural", name: "Behavioural" },
  { id: "situational", name: "Situational and ethical" },
  { id: "clinical", name: "Clinical and case-based" },
  { id: "policy", name: "US dental care and policy" },
  { id: "your-questions", name: "Your questions for them" },
];

/**
 * The bench test checklist on the Interview Prep page: the tasks schools most often set, then a
 * full timed mock. The ids must match BENCH_ITEM_IDS in backend/src/interview/types.ts.
 */
export const BENCH_ITEMS = [
  { id: "bench-class2-prep", name: "Class II amalgam preparation" },
  { id: "bench-class3-prep", name: "Class III composite preparation" },
  { id: "bench-crown-prep", name: "Posterior crown preparation" },
  {
    id: "bench-restorations",
    name: "Class II restorations (amalgam and composite)",
  },
  { id: "bench-rubber-dam", name: "Rubber dam isolation" },
  { id: "bench-timed-mock", name: "A full timed mock bench test" },
] as const;

export type BenchItemId = (typeof BENCH_ITEMS)[number]["id"];

/**
 * The required bench test prep course, above the tasks. It counts double in the bench score:
 * done is full, in progress half. Must match BENCH_COURSE_STATUSES in the backend.
 */
export const BENCH_COURSE_STATUSES = [
  { id: "not_done", name: "Not done" },
  { id: "in_progress", name: "In progress" },
  { id: "done", name: "Done" },
] as const;
export type BenchCourseStatus = (typeof BENCH_COURSE_STATUSES)[number]["id"];
/** How many tasks the course weighs as. */
export const BENCH_COURSE_WEIGHT = 2;

/** Two lines on each of the other tests some schools use: what it's like if you take it. */
export const OTHER_TESTS: { id: GuideId; name: string; about: string }[] = [
  {
    id: "kira",
    name: "Kira",
    about:
      "You answer questions online on video (sometimes typed), with no live interviewer. Each question has a short countdown to think and one attempt to answer.",
  },
  {
    id: "casper",
    name: "Casper",
    about:
      "You respond online to short real-life scenarios, typed and on video. There is no right answer: it's about how you reason, communicate and show empathy.",
  },
  {
    id: "written-test",
    name: "Written test",
    about:
      "It's usually the ADAT, a 200-question computer test of biomedical and clinical science and research (scored 200-800). A few schools ask for the DAT instead.",
  },
];
