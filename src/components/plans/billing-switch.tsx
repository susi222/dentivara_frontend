"use client";

import { YEARLY_SAVING, type Billing } from "@/content/plans";

/**
 * Monthly / Yearly, as two radio buttons styled as one pill switch (arrow keys move between
 * them).
 */
export function BillingSwitch({
  value,
  onChange,
  name,
}: {
  value: Billing;
  onChange: (billing: Billing) => void;
  /** The radio group's name: unique on the page. */
  name: string;
}) {
  const options: { id: Billing; label: string }[] = [
    { id: "monthly", label: "Monthly" },
    { id: "yearly", label: "Yearly" },
  ];
  return (
    <fieldset className="inline-flex">
      <legend className="sr-only">Billing</legend>
      <div className="ring-ink-200 inline-flex items-center gap-1 rounded-full bg-white p-1 shadow-sm ring-1">
        {options.map((option) => (
          <label
            key={option.id}
            className="text-ink-700 has-checked:bg-ink-900 hover:text-ink-950 has-focus-visible:ring-aqua-500 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors has-checked:text-white has-focus-visible:ring-2"
          >
            <input
              type="radio"
              name={name}
              value={option.id}
              checked={value === option.id}
              onChange={() => onChange(option.id)}
              className="sr-only"
            />
            {option.label}
            {option.id === "yearly" && (
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                {YEARLY_SAVING}
              </span>
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
