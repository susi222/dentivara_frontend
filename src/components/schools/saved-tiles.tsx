"use client";

import { Bookmark, CalendarClock, Coins, Scale } from "lucide-react";
import { StatTiles } from "@/components/ui/stat-tiles";
import { deadline, SOON_DAYS } from "@/lib/schools/deadline";
import { tuitionHeadline } from "@/lib/schools/format";
import { useSavedSchools } from "./saved-schools";

/**
 * The Saved page's stat tiles, worked out from the saved schools: how many, a shortcut to compare
 * the first two, how many deadlines are coming up soon, and the range of yearly tuition.
 */
export function SavedTiles() {
  const { status, schools } = useSavedSchools();
  const ready = status === "ready";

  const soon = schools.filter((school) => {
    const d = deadline(school.deadlineDate);
    return d.status === "upcoming" && d.daysLeft <= SOON_DAYS;
  }).length;

  const amounts = schools
    .map((school) => tuitionHeadline(school.tuitionFees)?.amount)
    .filter((amount): amount is string => Boolean(amount))
    .map((amount) => ({
      amount,
      value: Number(amount.replace(/[^0-9.]/g, "")),
    }))
    .filter(({ value }) => value > 0)
    .sort((a, b) => a.value - b.value);
  const tuition =
    amounts.length === 0
      ? "Not available yet"
      : amounts.length === 1
        ? amounts[0].amount
        : `${amounts[0].amount} \u2013 ${amounts[amounts.length - 1].amount}`;

  const [first, second] = schools;

  return (
    <StatTiles
      label="Your saved schools at a glance"
      items={[
        {
          icon: Bookmark,
          value: ready ? schools.length : "\u2013",
          label: schools.length === 1 ? "saved school" : "saved schools",
        },
        {
          icon: Scale,
          label: "Ready to compare",
          note:
            schools.length >= 2
              ? "Compare your saved schools"
              : "Save two schools to compare them",
          href:
            first && second
              ? `/compare?a=${first.slug}&b=${second.slug}`
              : undefined,
          tone: "blue",
        },
        {
          icon: CalendarClock,
          label: "Deadline alerts",
          note:
            soon === 0
              ? `No deadlines in the next ${SOON_DAYS} days`
              : `${soon} ${soon === 1 ? "deadline" : "deadlines"} in the next ${SOON_DAYS} days`,
          tone: "amber",
        },
        {
          icon: Coins,
          label: "Tuition snapshot",
          note: tuition,
          tone: "green",
        },
      ]}
    />
  );
}
