"use client";

import { Eye, EyeOff, TriangleAlert, type LucideIcon } from "lucide-react";
import { useState, type KeyboardEvent, type ReactNode } from "react";

type Props = {
  id: string;
  label: string;
  type?: "text" | "email" | "password" | "tel";
  autoComplete?: string;
  defaultValue?: string;
  hint?: string;
  /** Validation messages for this field. Only the first is shown, to keep the form calm. */
  errors?: string[];
  /** Marks the field invalid even when its message is shown elsewhere (e.g. a checklist). */
  invalid?: boolean;
  /** Extra content under the input, such as the password checklist. */
  children?: ReactNode;
  /** id of that extra content, so screen readers read it with the field. */
  describedById?: string;
  /** Decorative icon shown inside the input, on the left. */
  icon?: LucideIcon;
  /** Called with the value on every change (e.g. for a live password checklist). */
  onValueChange?: (value: string) => void;
  /** e.g. "numeric" for a code, so phones show the number pad. */
  inputMode?: "text" | "numeric" | "email" | "tel";
  maxLength?: number;
  /** Phone keyboards: "words" capitalises names, "none" suits emails and codes. */
  autoCapitalize?: "none" | "words";
  spellCheck?: boolean;
};

/**
 * Labelled input with accessible hint and error text (linked via aria-describedby).
 * Password fields get a show/hide toggle and a Caps Lock warning.
 */
export function FormField({
  id,
  label,
  type = "text",
  autoComplete,
  defaultValue,
  hint,
  errors,
  invalid: invalidOverride,
  children,
  describedById,
  icon: Icon,
  onValueChange,
  inputMode,
  maxLength,
  autoCapitalize,
  spellCheck,
}: Props) {
  const [revealed, setRevealed] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const isPassword = type === "password";
  const error = errors?.[0];
  const invalid = invalidOverride ?? Boolean(error);
  const describedBy =
    [
      hint && `${id}-hint`,
      describedById,
      error && `${id}-error`,
      capsLock && `${id}-caps`,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  function updateCapsLock(event: KeyboardEvent<HTMLInputElement>) {
    setCapsLock(event.getModifierState("CapsLock"));
  }

  return (
    <div>
      <label htmlFor={id} className="text-ink-900 block text-sm font-semibold">
        {label}
      </label>
      <div className="group/field relative mt-1.5">
        {Icon && (
          <Icon
            aria-hidden="true"
            className={`pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 transition-colors ${
              invalid
                ? "text-coral-500"
                : "text-ink-300 group-focus-within/field:text-aqua-600"
            }`}
          />
        )}
        <input
          id={id}
          name={id}
          type={isPassword && revealed ? "text" : type}
          autoComplete={autoComplete}
          inputMode={inputMode}
          maxLength={maxLength}
          autoCapitalize={autoCapitalize}
          spellCheck={spellCheck}
          defaultValue={defaultValue}
          required
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          onChange={
            onValueChange
              ? (event) => onValueChange(event.target.value)
              : undefined
          }
          onKeyDown={isPassword ? updateCapsLock : undefined}
          onKeyUp={isPassword ? updateCapsLock : undefined}
          onBlur={isPassword ? () => setCapsLock(false) : undefined}
          className={`text-ink-900 placeholder:text-ink-300 block min-h-[42px] w-full rounded-xl border bg-white px-4 py-2 text-base shadow-[inset_0_1px_2px_rgb(10_31_51/0.04)] autofill:shadow-[inset_0_0_0_1000px_#fff] autofill:[-webkit-text-fill-color:var(--color-ink-900)] transition-[border-color,box-shadow] outline-none focus:ring-4 ${
            isPassword ? "pr-14" : ""
          } ${Icon ? "pl-12" : ""} ${
            invalid
              ? "border-coral-500 focus:ring-coral-100"
              : "border-ink-200 focus:border-aqua-600 focus:ring-aqua-100"
          }`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((value) => !value)}
            aria-label={`${revealed ? "Hide" : "Show"} ${label.toLowerCase()}`}
            aria-controls={id}
            className="text-ink-600 hover:text-ink-900 absolute inset-y-0 right-1 my-auto inline-flex size-11 items-center justify-center rounded-lg"
          >
            {revealed ? (
              <EyeOff aria-hidden="true" className="size-5" />
            ) : (
              <Eye aria-hidden="true" className="size-5" />
            )}
          </button>
        )}
      </div>
      {capsLock && (
        <p
          id={`${id}-caps`}
          className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-amber-800"
        >
          <TriangleAlert aria-hidden="true" className="size-4" />
          Caps Lock is on
        </p>
      )}
      {hint && (
        <p id={`${id}-hint`} className="text-ink-600 mt-1.5 text-sm">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p
          id={`${id}-error`}
          className="text-coral-700 mt-1 text-[13px] leading-4"
        >
          {error}
        </p>
      )}
    </div>
  );
}
