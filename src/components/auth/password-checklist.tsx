import { Check, Circle, X } from "lucide-react";
import { PASSWORD_RULES } from "@/lib/auth/validation";

/**
 * Live password requirements. Each rule turns green when met; after the user has started
 * (or tried to submit), unmet rules turn red so it is clear what is missing.
 */
export function PasswordChecklist({
  id,
  value,
  showUnmet,
  inline = false,
}: {
  id: string;
  value: string;
  showUnmet: boolean;
  /** The rules side by side on one line (wrapping on narrow screens). */
  inline?: boolean;
}) {
  return (
    <ul
      id={id}
      className={
        inline
          ? "flex flex-wrap gap-x-4 gap-y-1 text-[13px]"
          : "mt-2.5 space-y-1 text-sm"
      }
    >
      {PASSWORD_RULES.map((rule) => {
        const met = rule.test(value);
        const failed = !met && showUnmet;
        const Icon = met ? Check : failed ? X : Circle;
        return (
          <li
            key={rule.label}
            data-state={met ? "met" : "unmet"}
            className={`flex items-center gap-2 ${
              met ? "text-aqua-700" : failed ? "text-coral-700" : "text-ink-600"
            }`}
          >
            <Icon
              aria-hidden="true"
              className={met ? "size-4" : failed ? "size-4" : "size-3.5"}
              strokeWidth={met || failed ? 2.5 : 2}
            />
            <span>
              {rule.label}
              <span className="sr-only">{met ? " (done)" : " (not yet)"}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
