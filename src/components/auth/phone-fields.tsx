"use client";

import { ChevronDown, Globe, Search } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import {
  COUNTRIES,
  countryFromInternational,
  exampleNumber,
  flagUrl,
  formatAsYouType,
  isCountry,
  PHONE_MAX,
  searchCountries,
} from "@/lib/auth/phone";

const LOOKS = {
  // As the sign-up form's other fields (FormField).
  auth: {
    label: "text-ink-900 block text-sm font-semibold",
    box: "min-h-[42px] text-base shadow-[inset_0_1px_2px_rgb(10_31_51/0.04)]",
    hint: "text-ink-600 mt-1.5 text-sm",
    error: "text-coral-700 mt-1 text-[13px] leading-4",
  },
  // As the profile page's fields.
  profile: {
    label: "text-ink-900 block text-sm font-semibold",
    box: "min-h-11 text-[15px]",
    hint: "text-ink-600 mt-1 text-xs",
    error: "text-coral-700 mt-1.5 text-[13px] font-medium",
  },
};

const digitsOf = (value: string) => value.replace(/\D/g, "");

/**
 * A phone number in one box, as on most sign-up pages: a Country button on the left (its
 * flag and dialling code, e.g. 🇮🇳 +91) that opens a searchable list, and the number on the
 * right, formatted as it is typed ("98765 43210"). Typing or pasting a number with its "+"
 * code picks the country by itself. One message at a time shows under the box.
 */
export function PhoneFields({
  id,
  label = "Phone number",
  required,
  country,
  number,
  onCountryChange,
  onNumberChange,
  onBlur,
  error,
  hint = "Your mobile number. Choose your country, then type the number.",
  names = { country: "phoneCountry", number: "phone" },
  look = "auth",
}: {
  /** The number box's id; the Country button is `${id}-country`. */
  id: string;
  label?: string;
  required?: boolean;
  country: string;
  number: string;
  onCountryChange: (country: string) => void;
  onNumberChange: (number: string) => void;
  onBlur?: () => void;
  error?: { field: "phoneCountry" | "phone"; message: string } | null;
  hint?: string;
  /** Form field names, for forms sent as FormData. */
  names?: { country: string; number: string };
  look?: keyof typeof LOOKS;
}) {
  const s = LOOKS[look];
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const numberBox = useRef<HTMLInputElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const chosen = COUNTRIES.find((c) => c.code === country);
  const results = searchCountries(query);
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = error ? errorId : hint ? hintId : undefined;
  const example = isCountry(country) ? exampleNumber(country) : null;

  // A number typed or pasted before the page finished loading is in the box but was never
  // seen by React (no country picked, so "Create account" stays off): read it once now.
  useEffect(() => {
    const box = numberBox.current;
    if (box && box.value && box.value !== number) {
      typeNumber(box.value, box.value.length);
    }
    // Only on the first render: later changes arrive through onChange.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close the list on a click anywhere else.
  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (!wrap.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  // Keep the highlighted country in view while moving with the arrow keys.
  useEffect(() => {
    if (!open) return;
    list.current
      ?.querySelector(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  function openList() {
    setQuery("");
    // Start on the chosen country, so the list opens where they are.
    setActive(
      Math.max(
        0,
        COUNTRIES.findIndex((c) => c.code === country),
      ),
    );
    setOpen(true);
    requestAnimationFrame(() => search.current?.focus());
  }

  function choose(code: string) {
    setOpen(false);
    onCountryChange(code);
    // Re-format what's typed for the new country, then carry on with the number.
    if (number) onNumberChange(formatAsYouType(code, digitsOf(number)));
    requestAnimationFrame(() => numberBox.current?.focus());
  }

  function searchKeys(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((a) => Math.min(results.length - 1, a + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (results[active]) choose(results[active].code);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      button.current?.focus();
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  }

  function typeNumber(value: string, caret: number) {
    // Typed or pasted with its "+" code: that picks the country.
    if (value.trim().startsWith("+")) {
      const found = countryFromInternational(value);
      if (found) {
        onCountryChange(found.country);
        onNumberChange(formatAsYouType(found.country, found.digits));
      } else {
        onNumberChange(value);
      }
      return;
    }
    // Letters are kept, so the check can say "Use digits only".
    if (/[^\d\s().+-]/.test(value)) {
      onNumberChange(value);
      return;
    }
    let digits = digitsOf(value);
    // Where the cursor is, counted in digits, so it stays there after formatting.
    let before = digitsOf(value.slice(0, caret)).length;
    // Backspace over a space or bracket removes the digit before it, as people expect.
    if (
      value.length < number.length &&
      digits === digitsOf(number) &&
      before > 0
    ) {
      digits = digits.slice(0, before - 1) + digits.slice(before);
      before -= 1;
    }
    const formatted = country ? formatAsYouType(country, digits) : digits;
    onNumberChange(formatted);
    // Put the cursor back after the same digit (formatting adds or moves spaces).
    let position = 0;
    for (
      let seen = 0;
      position < formatted.length && seen < before;
      position++
    ) {
      if (/\d/.test(formatted[position])) seen++;
    }
    requestAnimationFrame(() => {
      const box = numberBox.current;
      if (box && document.activeElement === box) {
        box.setSelectionRange(position, position);
      }
    });
  }

  return (
    // min-w-0: a fieldset is otherwise never narrower than its content (the open list's long
    // country names would push it past a phone's screen).
    <fieldset onBlur={onBlur} className="min-w-0">
      <legend className={s.label}>
        {label}
        {required && (
          <span className="text-coral-700" aria-hidden="true">
            {" "}
            *
          </span>
        )}
      </legend>
      <div ref={wrap} className="relative mt-1.5">
        <div
          className={`${s.box} flex w-full items-stretch rounded-xl border bg-white transition-[border-color,box-shadow] focus-within:ring-4 ${
            error
              ? "border-coral-500 focus-within:ring-coral-100"
              : "border-ink-200 focus-within:border-aqua-600 focus-within:ring-aqua-100"
          }`}
        >
          <button
            ref={button}
            id={`${id}-country`}
            type="button"
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            aria-label={
              chosen
                ? `Country: ${chosen.name} (${chosen.dial}). Change`
                : "Country: choose your country"
            }
            aria-invalid={error?.field === "phoneCountry" || undefined}
            aria-describedby={describedBy}
            onClick={() => (open ? setOpen(false) : openList())}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" && !open) {
                e.preventDefault();
                openList();
              }
            }}
            className="text-ink-900 hover:bg-aqua-50/60 flex shrink-0 items-center gap-1.5 rounded-l-xl border-r border-ink-100 pr-2 pl-3 font-semibold outline-none focus-visible:bg-aqua-50"
          >
            {chosen ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element -- a 5 KB flag icon */}
                <img
                  src={flagUrl(chosen.code)}
                  alt=""
                  width={22}
                  height={15}
                  className="h-[15px] w-[22px] rounded-[2px] object-cover shadow-[0_0_0_1px_rgb(10_31_51/0.08)]"
                />
                <span>{chosen.dial}</span>
              </>
            ) : (
              <>
                <Globe aria-hidden="true" className="text-ink-600 size-4" />
                <span className="text-ink-600 font-medium">Country</span>
              </>
            )}
            <ChevronDown
              aria-hidden="true"
              className={`text-ink-600 size-4 transition-transform ${open ? "rotate-180" : ""}`}
            />
          </button>
          <input
            ref={numberBox}
            id={id}
            name={names.number}
            type="tel"
            aria-label={label}
            // Sign-up needs a number (its fields show no star); the profile says so with `required`.
            required={required || look === "auth"}
            autoComplete="tel"
            inputMode="tel"
            maxLength={PHONE_MAX}
            placeholder={example ?? "Your number"}
            value={number}
            onChange={(e) =>
              typeNumber(
                e.target.value,
                e.target.selectionStart ?? e.target.value.length,
              )
            }
            aria-invalid={error?.field === "phone" || undefined}
            aria-describedby={describedBy}
            className="text-ink-900 placeholder:text-ink-300 min-w-0 flex-1 rounded-r-xl bg-transparent px-3 py-2 outline-none"
          />
        </div>
        <input type="hidden" name={names.country} value={country} />

        {open && (
          <div className="border-ink-100 absolute inset-x-0 top-full z-30 mt-1.5 overflow-hidden rounded-xl border bg-white shadow-[0_18px_40px_-16px_rgb(11_53_80/0.45)]">
            <div className="border-ink-100 relative border-b p-2">
              <Search
                aria-hidden="true"
                className="text-ink-600 pointer-events-none absolute top-1/2 left-5 size-4 -translate-y-1/2"
              />
              <input
                ref={search}
                type="text"
                role="combobox"
                aria-label="Search country"
                aria-expanded="true"
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={
                  results[active]
                    ? `${listId}-${results[active].code}`
                    : undefined
                }
                autoComplete="off"
                spellCheck={false}
                placeholder="Search country or code"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                onKeyDown={searchKeys}
                className="border-ink-200 text-ink-900 placeholder:text-ink-300 focus:border-aqua-600 focus:ring-aqua-100 block min-h-10 w-full rounded-lg border bg-white pr-3 pl-9 text-base outline-none focus:ring-4"
              />
            </div>
            <ul
              ref={list}
              id={listId}
              role="listbox"
              aria-label="Country"
              className="max-h-64 overflow-y-auto overscroll-contain py-1"
            >
              {results.map((c, index) => (
                <li
                  key={c.code}
                  id={`${listId}-${c.code}`}
                  data-index={index}
                  role="option"
                  aria-selected={c.code === country}
                  // Keep focus in the search box while clicking.
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => choose(c.code)}
                  className={`flex min-h-10 cursor-pointer items-center gap-3 px-3 py-2 text-sm ${
                    index === active ? "bg-aqua-50" : ""
                  } ${c.code === country ? "text-aqua-800 font-semibold" : "text-ink-900"}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- a 5 KB flag icon */}
                  <img
                    src={flagUrl(c.code)}
                    alt=""
                    width={22}
                    height={15}
                    loading="lazy"
                    className="h-[15px] w-[22px] shrink-0 rounded-[2px] object-cover shadow-[0_0_0_1px_rgb(10_31_51/0.08)]"
                  />
                  <span className="min-w-0 flex-1 truncate">{c.name}</span>
                  <span className="text-ink-600 tabular-nums">{c.dial}</span>
                </li>
              ))}
            </ul>
            {results.length === 0 && (
              <p role="status" className="text-ink-600 px-3 py-3 text-sm">
                No country matches &ldquo;{query}&rdquo;.
              </p>
            )}
          </div>
        )}
      </div>
      {hint && !error && (
        <p id={hintId} className={s.hint}>
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className={s.error}>
          {error.message}
        </p>
      )}
    </fieldset>
  );
}
