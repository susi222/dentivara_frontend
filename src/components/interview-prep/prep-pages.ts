import {
  FileText,
  Hand,
  ListChecks,
  MessagesSquare,
  Scale,
  Timer,
  Video,
  type LucideIcon,
} from "lucide-react";
import type { GuideId } from "@/content/interview-prep";

export const GUIDE_ICONS: Record<GuideId, LucideIcon> = {
  interview: MessagesSquare,
  "bench-test": Hand,
  kira: Video,
  casper: Scale,
  "written-test": FileText,
};

export type PrepPageSlug = GuideId | "questions" | "practice";

export type PrepPageInfo = {
  slug: PrepPageSlug;
  title: string;
  /** One line on the overview card. */
  blurb: string;
  icon: LucideIcon;
  group: "interview" | "tests";
};

/** The interview prep pages, in reading order: the overview links to each, and each page to the next. */
export const PREP_PAGES: PrepPageInfo[] = [
  {
    slug: "interview",
    title: "Interview day",
    blurb: "What happens on the day and how to get ready.",
    icon: GUIDE_ICONS.interview,
    group: "interview",
  },
  {
    slug: "questions",
    title: "Interview questions",
    blurb:
      "The six question types and how to answer each. Tick them off as you're ready.",
    icon: ListChecks,
    group: "interview",
  },
  {
    slug: "practice",
    title: "Practice",
    blurb: "Answer a random question out loud against the clock.",
    icon: Timer,
    group: "interview",
  },
  {
    slug: "bench-test",
    title: "Bench test",
    blurb: "The hands-on exam on a manikin: what's tested and how it's graded.",
    icon: GUIDE_ICONS["bench-test"],
    group: "tests",
  },
  {
    slug: "kira",
    title: "Kira",
    blurb: "A recorded video assessment with no live interviewer.",
    icon: GUIDE_ICONS.kira,
    group: "tests",
  },
  {
    slug: "casper",
    title: "Casper",
    blurb: "An online test of how you handle real-life situations.",
    icon: GUIDE_ICONS.casper,
    group: "tests",
  },
  {
    slug: "written-test",
    title: "Written tests",
    blurb: "The ADAT, the DAT and written exams some schools mention.",
    icon: GUIDE_ICONS["written-test"],
    group: "tests",
  },
];

export function prepHref(slug: PrepPageSlug) {
  return `/interview-prep/${slug}`;
}
