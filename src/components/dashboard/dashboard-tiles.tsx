"use client";

import { Bookmark, CalendarClock, ClipboardCheck, Gauge } from "lucide-react";
import { readinessStatus } from "@/components/readiness/readiness-badge";
import { StatTiles } from "@/components/ui/stat-tiles";
import { daysLeftText } from "@/lib/dashboard/next-deadlines";
import { useDashboard } from "./dashboard-data";

/** Keeps the second line's height while the numbers load. */
const BLANK = " ";

/** "Jan 29", kept on one line; the days left underneath make the year clear. */
function shortDate(date: Date): string {
  return date
    .toLocaleDateString("en-US", { month: "short", day: "numeric" })
    .replace(" ", BLANK);
}

/** The four numbers in the dashboard's banner; a dash while they load. */
export function DashboardTiles() {
  const state = useDashboard();
  const data = state.status === "ready" ? state.data : null;
  const tracked = data?.applications.length ?? 0;
  const applied =
    data?.applications.filter((a) => a.application.submitted).length ?? 0;
  const next = data && (data.deadlines.yours[0] ?? data.deadlines.others[0]);

  let deadlineNote = BLANK;
  if (next) {
    deadlineNote = daysLeftText(next.deadline.daysLeft);
    if (next.reason === "other") deadlineNote += " (any school)";
  } else if (data) {
    deadlineNote = "None published";
  }

  return (
    <StatTiles
      label="Your dashboard at a glance"
      headingFont
      items={[
        {
          icon: Gauge,
          value: data ? `${data.readiness.percent}%` : "–",
          label: "Readiness score",
          note: data ? readinessStatus(data.readiness.percent) : BLANK,
          href: "/preparation",
        },
        {
          icon: ClipboardCheck,
          value: data ? applied : "–",
          label: applied === 1 ? "School applied to" : "Schools applied to",
          note: data ? `${tracked} in Apply & Track` : BLANK,
          tone: "green",
          href: "/applications",
        },
        {
          icon: Bookmark,
          value: data ? data.saved.length : "–",
          label: data?.saved.length === 1 ? "Saved school" : "Saved schools",
          note: data ? "Your shortlist" : BLANK,
          tone: "blue",
          href: "/saved",
        },
        {
          icon: CalendarClock,
          value: next ? shortDate(next.deadline.date) : "–",
          label: "Next deadline",
          note: deadlineNote,
          tone: "amber",
          href: "#deadlines-title",
        },
      ]}
    />
  );
}
