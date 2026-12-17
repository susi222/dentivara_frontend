"use client";

import {
  Bookmark,
  CircleCheckBig,
  ClipboardList,
  ListChecks,
  MessageSquareText,
  Target,
} from "lucide-react";
import { useInterviewReadiness } from "@/components/interview-prep/use-interview-readiness";
import { StatTiles } from "@/components/ui/stat-tiles";
import { useDashboard } from "./dashboard-data";

/** Keeps the second line's height while the numbers load. */
const BLANK = " ";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/**
 * The dashboard's numbers: the three scores, then the user's schools (saved, in Apply &
 * Track, applied to). A dash while they load.
 */
export function DashboardTiles() {
  const state = useDashboard();
  const data = state.status === "ready" ? state.data : null;
  const interview = useInterviewReadiness().readiness;

  const steps = data?.readiness.steps ?? [];
  const stepsDone = steps.filter((s) => s.state === "done").length;

  const schools = data?.applications ?? [];
  const application =
    schools.length > 0
      ? Math.round(
          schools.reduce((sum, a) => sum + a.readiness.percent, 0) /
            schools.length,
        )
      : null;
  const applied = schools.filter(
    (a) => a.application.submitted || a.application.decision !== null,
  ).length;

  /** The interview questions and bench test scores side by side, each with its name. */
  const interviewScores = (
    <span className="flex flex-wrap gap-x-5 gap-y-1">
      {[
        { name: "Interview", percent: interview?.percent },
        { name: "Bench test", percent: interview?.bench.percent },
      ].map((s) => (
        <span key={s.name}>
          {s.percent === undefined ? "–" : `${s.percent}%`}
          <span className="block font-sans text-[13px] font-semibold sm:text-[15px]">
            {s.name}
          </span>
        </span>
      ))}
    </span>
  );

  const count = (n: number | undefined) => (data ? n : "–");

  return (
    <div className="space-y-2.5 sm:space-y-3">
      <StatTiles
        label="Your scores"
        headingFont
        featured
        items={[
          {
            icon: ListChecks,
            value: data ? `${data.readiness.percent}%` : "–",
            label: "Requirements score",
            note: data ? `${stepsDone} of ${steps.length} done` : BLANK,
            href: "/preparation",
          },
          {
            icon: Target,
            value: application === null ? "–" : `${application}%`,
            label: "Application readiness",
            note: !data
              ? BLANK
              : schools.length === 0
                ? "Add a school to Apply & Track"
                : `Across ${plural(schools.length, "school")}`,
            tone: "green",
            href: "/applications",
          },
          {
            icon: MessageSquareText,
            value: interviewScores,
            label: <span className="sr-only">Interview prep scores</span>,
            tone: "blue",
            href: "/interview-prep",
          },
        ]}
      />
      <StatTiles
        label="Your schools"
        headingFont
        columns={3}
        items={[
          {
            icon: Bookmark,
            value: count(data?.saved.length),
            label: "Saved schools",
            note: "Open Saved",
            tone: "blue",
            href: "/saved",
          },
          {
            icon: ClipboardList,
            value: count(schools.length),
            label: "In Apply & Track",
            note: "Schools you're applying to",
            tone: "amber",
            href: "/applications",
          },
          {
            icon: CircleCheckBig,
            value: count(applied),
            label: "Applied",
            note: "Marked as applied",
            tone: "green",
            href: "/applications",
          },
        ]}
      />
    </div>
  );
}
