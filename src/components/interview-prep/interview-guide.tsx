import {
  CalendarCheck,
  CircleCheck,
  CircleHelp,
  Eye,
  Info,
  Lightbulb,
  ListChecks,
  MessagesSquare,
  Target,
  type LucideIcon,
} from "lucide-react";
import { ExternalLinkText } from "@/components/schools/field-value";
import type { Guide, GuideBlock } from "@/content/interview-prep";

/** An icon for a section, from its title ("What to expect", "On the day", …). */
function blockIcon(title: string): LucideIcon {
  const t = title.toLowerCase();
  if (t.includes("step by step") || t.includes("how to prepare"))
    return ListChecks;
  if (t.includes("expect")) return Eye;
  if (t.includes("on the day") || t.includes("before the day"))
    return CalendarCheck;
  if (t.includes("look for") || t.includes("examiners")) return Target;
  if (t.includes("check whether")) return CircleHelp;
  if (t.includes("interview day")) return MessagesSquare;
  return Info;
}

/** Steps to follow in order are numbered; everything else gets a tick. */
function isSteps(block: GuideBlock) {
  return block.title.toLowerCase().includes("step by step");
}

/**
 * One guide's page body (interview day, bench test, Kira, Casper or written tests): what to
 * expect and how to prepare, the one thing to remember, and the official sources.
 */
export function GuideContent({ guide }: { guide: Guide }) {
  return (
    <div className="space-y-4">
      {guide.blocks.map((block) => {
        const Icon = blockIcon(block.title);
        const steps = isSteps(block);
        const List = steps ? "ol" : "ul";
        return (
          <section
            key={block.title}
            className="border-ink-100 relative overflow-hidden rounded-2xl border bg-white bg-[radial-gradient(ellipse_at_top_right,#e6f7f1,transparent_45%)] p-5 shadow-[0_14px_34px_-22px_rgb(11_61_53/0.45)] sm:p-6"
          >
            <div className="flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#e3f7f0] to-[#c4ecdf]">
                <Icon aria-hidden="true" className="text-aqua-700 size-5" />
              </span>
              <h2 className="font-display text-ink-950 text-xl font-semibold tracking-tight sm:text-[1.4rem]">
                {block.title}
              </h2>
            </div>
            {block.intro && (
              <p className="text-ink-600 mt-3 text-sm leading-relaxed">
                {block.intro}
              </p>
            )}
            <List className="text-ink-800 mt-4 space-y-3 text-[15px] leading-relaxed">
              {block.items.map((item, i) => (
                <li key={item} className="flex gap-3">
                  {steps ? (
                    <span
                      aria-hidden="true"
                      className="bg-aqua-700 mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold text-white"
                    >
                      {i + 1}
                    </span>
                  ) : (
                    <CircleCheck
                      aria-hidden="true"
                      className="text-aqua-500 mt-[3px] size-[18px] shrink-0"
                    />
                  )}
                  <span className="min-w-0">{item}</span>
                </li>
              ))}
            </List>
          </section>
        );
      })}

      {guide.tip && (
        <p className="border-aqua-300/70 text-ink-800 flex gap-3 rounded-2xl border bg-gradient-to-r from-[#dff5ee] to-white px-5 py-4 text-[15px] leading-relaxed">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-amber-100">
            <Lightbulb aria-hidden="true" className="size-4 text-amber-600" />
          </span>
          <span>
            <span className="text-ink-950 font-semibold">Remember: </span>
            {guide.tip}
          </span>
        </p>
      )}

      <div className="text-sm">
        <p className="text-ink-700 font-semibold">Sources</p>
        <ul className="mt-1.5 space-y-1">
          {guide.sources.map((source) => (
            <li key={source.href}>
              <ExternalLinkText href={source.href} label={source.label} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
