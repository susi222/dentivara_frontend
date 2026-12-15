import Image, { type StaticImageData } from "next/image";
import cardBench from "@/assets/illustrations/card-bench-test.webp";
import cardCasper from "@/assets/illustrations/card-casper.webp";
import cardInterview from "@/assets/illustrations/card-interview.webp";
import cardKira from "@/assets/illustrations/card-kira.webp";
import cardPractice from "@/assets/illustrations/card-practice.webp";
import cardQuestions from "@/assets/illustrations/card-questions.webp";
import cardWritten from "@/assets/illustrations/card-written-test.webp";
import compareCampus from "@/assets/illustrations/compare-campus.webp";
import heroApplications from "@/assets/illustrations/hero-applications.webp";
import heroCompare from "@/assets/illustrations/hero-compare.webp";
import heroPrep from "@/assets/illustrations/hero-prep.webp";
import heroProfile from "@/assets/illustrations/hero-profile.webp";
import heroSaved from "@/assets/illustrations/hero-saved.webp";
import heroSchools from "@/assets/illustrations/hero-schools.webp";
import sidebarTooth from "@/assets/illustrations/sidebar-tooth.webp";
import toothMirror from "@/assets/illustrations/tooth-mirror.webp";
import { Depth3D } from "@/components/illustrations/depth";
import type { PrepPageSlug } from "@/components/interview-prep/prep-pages";

/*
 * The illustrations from the DentiVara design mock-ups (src/assets/illustrations), cut out with
 * softly faded edges so they blend into the mint backgrounds. All are decorative (empty alt).
 * To use sharper originals later, replace the .webp files with the same names.
 */

type ArtProps = { className?: string };

function Art({
  src,
  className = "",
  sizes,
  priority = false,
}: {
  src: StaticImageData;
  className?: string;
  sizes: string;
  priority?: boolean;
}) {
  return (
    <Depth3D className={className}>
      <Image
        src={src}
        alt=""
        sizes={sizes}
        priority={priority}
        className="h-auto w-full select-none"
        draggable={false}
      />
    </Depth3D>
  );
}

const HERO_SIZES = "(min-width: 1024px) 320px, (min-width: 640px) 272px, 120px";

/** Page header illustrations (tooth on a glowing stand). */
export const DashboardArt = ({ className = "" }: ArtProps) => (
  <Art
    src={toothMirror}
    // This picture's edges aren't fully faded; the mask finishes the job at banner size.
    className={`[mask-image:linear-gradient(to_right,transparent,black_12%,black_95%,transparent),linear-gradient(transparent,black_12%,black_82%,transparent)] [mask-composite:intersect] ${className}`}
    sizes={HERO_SIZES}
    priority
  />
);
export const SchoolsArt = ({ className }: ArtProps) => (
  <Art src={heroSchools} className={className} sizes={HERO_SIZES} priority />
);
export const SavedArt = ({ className }: ArtProps) => (
  <Art src={heroSaved} className={className} sizes={HERO_SIZES} priority />
);
export const CompareArt = ({ className }: ArtProps) => (
  <Art src={heroCompare} className={className} sizes={HERO_SIZES} priority />
);
export const ApplicationsArt = ({ className }: ArtProps) => (
  <Art
    src={heroApplications}
    className={className}
    sizes={HERO_SIZES}
    priority
  />
);
export const PrepArt = ({ className }: ArtProps) => (
  <Art src={heroPrep} className={className} sizes={HERO_SIZES} priority />
);
export const ProfileArt = ({ className }: ArtProps) => (
  <Art src={heroProfile} className={className} sizes="220px" />
);

/** The campus scene on the empty compare panels. */
export const CampusPicture = ({ className }: ArtProps) => (
  <Art src={compareCampus} className={className} sizes="300px" />
);

/** A tooth with a dental mirror among leaves (decoration under the filters). */
export const ToothMirrorArt = ({ className }: ArtProps) => (
  <Art src={toothMirror} className={className} sizes="240px" />
);

/** The glassy teal tooth at the foot of the sidebar. */
export const SidebarToothArt = ({ className }: ArtProps) => (
  <Art src={sidebarTooth} className={className} sizes="130px" />
);

const PREP_ART: Partial<Record<PrepPageSlug, StaticImageData>> = {
  interview: cardInterview,
  questions: cardQuestions,
  practice: cardPractice,
  "bench-test": cardBench,
  kira: cardKira,
  casper: cardCasper,
  "written-test": cardWritten,
};

/** The small picture for an interview prep page: a calendar, a stopwatch, a laptop… */
export function PrepPageArt({
  slug,
  className,
}: {
  slug: PrepPageSlug;
  className?: string;
}) {
  const src = PREP_ART[slug];
  return src ? <Art src={src} className={className} sizes="180px" /> : null;
}
