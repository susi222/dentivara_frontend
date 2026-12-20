/**
 * Application deadlines from the dataset's "Deadline Date" column: "2027-01-29" when the
 * school states the year, "--07-31" for a yearly date it states without one, or "".
 * Everything is computed against the viewer's local date.
 */
export type Deadline =
  | {
      status: "upcoming";
      date: Date;
      /** The school gives the date without a year; it repeats every year. */
      yearly: boolean;
      daysLeft: number;
    }
  | { status: "passed"; date: Date }
  | { status: "none" };

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function daysBetween(from: Date, to: Date): number {
  // Rounding absorbs daylight-saving shifts between the two local midnights.
  return Math.round((to.getTime() - from.getTime()) / DAY_MS);
}

/** A local date, moving Feb 29 to Feb 28 in years without it. */
function localDate(year: number, month: number, day: number): Date {
  const date = new Date(year, month - 1, day);
  return date.getMonth() === month - 1 ? date : new Date(year, month - 1, 28);
}

export function deadline(value: string, today: Date = new Date()): Deadline {
  const now = startOfDay(today);
  const match = /^(\d{4}|-)-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return { status: "none" };
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (match[1] === "-") {
    let date = localDate(now.getFullYear(), month, day);
    if (date < now) date = localDate(now.getFullYear() + 1, month, day);
    return {
      status: "upcoming",
      date,
      yearly: true,
      daysLeft: daysBetween(now, date),
    };
  }

  const date = localDate(Number(match[1]), month, day);
  return date < now
    ? { status: "passed", date }
    : {
        status: "upcoming",
        date,
        yearly: false,
        daysLeft: daysBetween(now, date),
      };
}

/** Days within which a deadline counts as "closing soon". */
export const SOON_DAYS = 60;

/** "Jan 29, 2027", or "Jul 31" for yearly dates. */
export function formatDeadline(
  d: Exclude<Deadline, { status: "none" }>,
): string {
  return d.date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(d.status === "upcoming" && d.yearly ? {} : { year: "numeric" }),
  });
}

/**
 * Which class a deadline is for, as a month and year: "May 2027", "Spring 2028" or "2027".
 * The school data states it as "July 2027", or for a yearly date relative to it ("the
 * following May": the year after the deadline shown). Null when the school doesn't say.
 */
export function classStartFor(
  classStart: string | undefined,
  d: Deadline,
): string | null {
  const text = classStart?.trim();
  if (!text || d.status === "none") return null;
  const relative = /^the following (.+)$/i.exec(text);
  if (!relative) return text.charAt(0).toUpperCase() + text.slice(1);
  const year = d.date.getFullYear() + 1;
  const when = relative[1].toLowerCase();
  if (when === "year") return String(year);
  return `${when.charAt(0).toUpperCase()}${when.slice(1)} ${year}`;
}

/**
 * A deadline's class as a short tag: "For Jan 2027 class", or "For 2027 class" when the
 * school gives no month. Null when the school doesn't say.
 */
export function forClassTag(
  classStart: string | undefined,
  d: Deadline,
): string | null {
  const when = classStartFor(classStart, d);
  const year = when?.match(/\d{4}/)?.[0];
  if (!when || !year) return null;
  const month =
    /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* /.exec(when)?.[1];
  return `For ${month ? `${month} ` : ""}${year} class`;
}

/**
 * A deadline's class in plain words, for anyone reading it: "For the class starting January
 * 2027" ("starting in 2027" when only the year is known). Null when the school doesn't say.
 */
export function forClassLine(
  classStart: string | undefined,
  d: Deadline,
): string | null {
  const when = classStartFor(classStart, d);
  if (!when) return null;
  return `For the class starting ${/^\d/.test(when) ? "in " : ""}${when}`;
}
