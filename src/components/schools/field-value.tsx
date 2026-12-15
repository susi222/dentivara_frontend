import { ExternalLink } from "lucide-react";
import { fieldText, type FieldKey } from "@/lib/schools/fields";
import {
  idpDetails,
  isUnavailable,
  parseTuition,
  siteName,
  splitList,
  unavailableParts,
} from "@/lib/schools/format";
import type { SchoolDetail } from "@/lib/schools/types";

/** Renders one school attribute, formatted for its type. Shared by details and compare. */
export function FieldValue({
  school,
  field,
}: {
  school: SchoolDetail;
  field: FieldKey;
}) {
  const text = fieldText(school, field);

  if (isUnavailable(text)) {
    return <Unavailable text={text} />;
  }

  switch (field) {
    case "tuitionFees":
      return <TuitionValue text={text} />;
    case "admissionRequirements":
    case "otherRequirements":
      return <BulletList items={splitList(text)} />;
    case "internationalDentistProgram":
      return <span className="font-medium">{idpDetails(text)}</span>;
    case "officialWebsite":
      return <ExternalLinkText href={text} label={siteName(text)} />;
    case "programType":
      return <span>{`${text} (${degreeNames[text] ?? text})`}</span>;
    default:
      // Multi-part values ("3; Written within 12 months") become a short list.
      return <BulletList items={splitList(text)} />;
  }
}

const degreeNames: Record<string, string> = {
  DDS: "Doctor of Dental Surgery",
  DMD: "Doctor of Dental Medicine",
};

/** A link that opens an official page in a new tab. */
export function ExternalLinkText({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-aqua-700 hover:text-ink-900 inline-flex min-h-11 items-center gap-1 font-semibold break-words underline underline-offset-2"
    >
      {label}
      <ExternalLink aria-hidden="true" className="size-3.5 shrink-0" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

/** Marks a field the school does not publish, plus any related detail it does publish. */
export function Unavailable({ text }: { text: string }) {
  const { note, details } = unavailableParts(text);
  return (
    <span className="text-ink-600 block font-normal">
      <span className="bg-sand text-ink-700 rounded-md px-2 py-0.5 text-xs font-semibold">
        Not published
      </span>{" "}
      <span className="text-sm">
        The school&apos;s website doesn&apos;t state this
        {note ? ` ${note}` : ""}.
      </span>
      {details.map((detail, i) => (
        <span key={i} className="text-ink-700 mt-1 block text-[13px]">
          {detail}
        </span>
      ))}
    </span>
  );
}

function TuitionValue({ text }: { text: string }) {
  const tuition = parseTuition(text);
  if (!tuition) return <BulletList items={splitList(text)} />;
  return (
    <div className="space-y-1.5">
      <p className="text-ink-600 text-sm">
        {tuition.period} · {tuition.basis}
      </p>
      <ul className="space-y-1">
        {tuition.amounts.map((amount, i) => (
          <li key={i} className="text-ink-900 font-medium">
            {amount}
          </li>
        ))}
      </ul>
    </div>
  );
}

function BulletList({ items }: { items: string[] }) {
  if (items.length <= 1) return <span>{items[0]}</span>;
  return (
    <ul className="marker:text-aqua-600 list-disc space-y-1 pl-5">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}
