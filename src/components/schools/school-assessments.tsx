import { GUIDE_ICONS } from "@/components/interview-prep/prep-pages";
import type { GuideId } from "@/content/interview-prep";
import {
  schoolAssessments,
  writtenTests,
  type WrittenTest,
} from "@/lib/schools/assessments";

const TITLES: Record<GuideId, string> = {
  interview: "Interview",
  "bench-test": "Bench test",
  kira: "Kira assessment",
  casper: "Casper test",
  "written-test": "Written test",
};

const WRITTEN_ABOUT: Record<WrittenTest["name"], string> = {
  ADAT: "The ADA's written admission test for advanced programs.",
  DAT: "The written entry test US dental students take.",
  "Written exam": "A written exam as part of admission.",
  "Assessment exam":
    "The school doesn't say whether it's written or hands-on. Ask when you're invited.",
};

/**
 * "Interview and assessments" on a school page: the interview, bench test, Kira, Casper and
 * written tests this school publishes, each quoting its own words.
 */
export function SchoolAssessments({
  otherRequirements,
  boardExam = "",
}: {
  otherRequirements: string;
  /** Read for written tests only: one school lists the DAT here. */
  boardExam?: string;
}) {
  const found = schoolAssessments(otherRequirements);
  const written = writtenTests(boardExam, otherRequirements);

  if (found.length === 0 && written.length === 0) {
    return (
      <div className="text-ink-700 space-y-2 p-5 text-[15px] leading-relaxed sm:px-6">
        <p>
          This school doesn&apos;t publish its interview format. Most advanced
          standing programs interview invited applicants, and many add a bench
          test, so check your invitation.
        </p>
      </div>
    );
  }

  return (
    <ul className="divide-ink-100 divide-y">
      {found.map((a) => {
        const Icon = GUIDE_ICONS[a.kind];
        return (
          <li key={a.kind} className="flex gap-3 px-5 py-3.5 sm:px-6">
            <span className="bg-aqua-50 text-aqua-700 grid size-9 shrink-0 place-items-center rounded-lg">
              <Icon aria-hidden="true" className="size-[18px]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-ink-950 font-semibold">
                {TITLES[a.kind]}
                {a.possible && (
                  <span className="bg-sand text-ink-700 ml-2 rounded-md px-2 py-0.5 text-xs font-semibold">
                    Possible
                  </span>
                )}
              </p>
              {/* Short items ("Bench test", "Kira assessment") say no more than the title. */}
              {a.source.split(/\s+/).length > 3 && (
                <p className="text-ink-600 mt-0.5 text-sm">
                  The school says: &ldquo;{a.source}&rdquo;
                </p>
              )}
            </div>
          </li>
        );
      })}
      {written.map((w) => {
        const Icon = GUIDE_ICONS["written-test"];
        return (
          <li key={w.name} className="flex gap-3 px-5 py-3.5 sm:px-6">
            <span className="bg-aqua-50 text-aqua-700 grid size-9 shrink-0 place-items-center rounded-lg">
              <Icon aria-hidden="true" className="size-[18px]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-ink-950 font-semibold">
                {w.name}
                {w.status && (
                  <span
                    className={`ml-2 rounded-md px-2 py-0.5 text-xs font-semibold ${
                      w.status === "Required"
                        ? "bg-coral-100 text-coral-700"
                        : "bg-sand text-ink-700"
                    }`}
                  >
                    {w.status}
                  </span>
                )}
              </p>
              <p className="text-ink-700 mt-0.5 text-sm">
                {WRITTEN_ABOUT[w.name]}
              </p>
              <p className="text-ink-600 mt-0.5 text-sm">
                The school says: &ldquo;{w.source}&rdquo;
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
