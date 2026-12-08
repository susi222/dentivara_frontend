import { CircleCheck, CircleHelp, CircleMinus, Globe } from "lucide-react";
import { idpLabels, idpStatus, type IdpStatus } from "@/lib/schools/format";

/** DDS / DMD pill. */
export function ProgramTypeBadge({ type }: { type: string }) {
  return (
    <span className="bg-aqua-700 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide text-white">
      {type}
    </span>
  );
}

const idpStyles: Record<IdpStatus, { className: string; Icon: typeof Globe }> =
  {
    yes: { className: "bg-aqua-50 text-aqua-700", Icon: CircleCheck },
    no: { className: "bg-ink-100 text-ink-700", Icon: CircleMinus },
    unclear: { className: "bg-coral-100 text-coral-700", Icon: CircleHelp },
    unknown: { className: "bg-sand text-ink-600", Icon: CircleHelp },
  };

/**
 * Who can apply: open to international applicants, or limited to US citizens and permanent
 * residents. Nothing is shown when the school's site doesn't say.
 */
export function VisaBadge({ value }: { value: string }) {
  if (value === "Yes") {
    return (
      <span className="bg-aqua-50 text-aqua-700 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold">
        <Globe aria-hidden="true" className="size-3.5" />
        Open to international applicants
      </span>
    );
  }
  if (value === "No") {
    return (
      <span className="bg-aqua-50 text-ink-800 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold">
        <CircleCheck aria-hidden="true" className="text-aqua-600 size-3.5" />
        US citizens &amp; permanent residents only
      </span>
    );
  }
  return null;
}

/** Whether the school publishes an International Dentist / advanced standing program. */
export function IdpBadge({ value }: { value: string }) {
  const status = idpStatus(value);
  const { className, Icon } = idpStyles[status];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${className}`}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      {idpLabels[status]}
    </span>
  );
}
