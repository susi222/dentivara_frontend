"use client";

import {
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
} from "react";

const LENGTH = 6;

/**
 * The emailed 6-digit code as six boxes, one digit each. Typing moves to the next box,
 * Backspace goes back, and pasting the code (or a phone filling it in from the email) fills
 * every box at once. The digits are sent with the form as one hidden `name` field.
 * `onComplete` is called with the code whenever the last empty box is filled, so the page can
 * check it without a button press.
 */
export function CodeInput({
  id,
  name = id,
  label = "6-digit code",
  errors,
  onComplete,
}: {
  id: string;
  name?: string;
  label?: string;
  /** Validation messages; only the first is shown. */
  errors?: string[];
  /** Called with all six digits when the boxes have just been filled. */
  onComplete?: (code: string) => void;
}) {
  const [digits, setDigits] = useState<string[]>(() => Array(LENGTH).fill(""));
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const error = errors?.[0];

  const focus = (index: number) => {
    const box = boxes.current[Math.max(0, Math.min(LENGTH - 1, index))];
    box?.focus();
    box?.select();
  };

  /** Puts `text`'s digits into the boxes from `start` on, then moves to the next empty one. */
  function fillFrom(start: number, text: string) {
    const incoming = text.replace(/\D/g, "").slice(0, LENGTH - start);
    if (!incoming) return;
    const next = [...digits];
    for (const [k, d] of [...incoming].entries()) next[start + k] = d;
    setDigits(next);
    const end = start + incoming.length;
    // Just completed (the last empty box filled, or the last box typed), not a digit fixed
    // in the middle of a code that was already complete.
    if (next.every(Boolean) && (end === LENGTH || !digits.every(Boolean))) {
      // Complete: hand the code over and close the phone keyboard.
      boxes.current[end - 1]?.blur();
      onComplete?.(next.join(""));
    } else {
      focus(end);
    }
  }

  function change(index: number, value: string) {
    const typed = value.replace(/\D/g, "");
    if (!typed) {
      // A letter or space: ignore it. An emptied box: clear that digit.
      if (!value) setDigits((d) => d.map((x, k) => (k === index ? "" : x)));
      return;
    }
    const old = digits[index];
    // One new digit typed next to the one already there: keep the new one.
    if (typed.length === 2 && old && typed.includes(old)) {
      fillFrom(index, typed[0] === old ? typed[1] : typed[0]);
      return;
    }
    // One digit, or the whole code at once (filled in by the phone or a password manager).
    fillFrom(index, typed);
  }

  function keyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    // A digit key: put it in this box and move on, even when it's the digit already there
    // (that changes nothing, so the browser wouldn't report a change).
    if (
      /^\d$/.test(event.key) &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      event.preventDefault();
      fillFrom(index, event.key);
    } else if (event.key === "Backspace" && !digits[index] && index > 0) {
      event.preventDefault();
      setDigits((d) => d.map((x, k) => (k === index - 1 ? "" : x)));
      focus(index - 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focus(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focus(index + 1);
    }
  }

  function paste(index: number, event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const text = event.clipboardData.getData("text");
    // A whole code pasted into any box fills from the first box.
    const clean = text.replace(/\D/g, "");
    fillFrom(clean.length >= LENGTH ? 0 : index, clean);
  }

  return (
    <div>
      <label
        htmlFor={`${id}-1`}
        className="text-ink-900 block text-sm font-semibold"
      >
        {label}
      </label>
      <div className="mt-1.5 grid max-w-sm grid-cols-6 gap-1.5 sm:gap-3">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              boxes.current[index] = el;
            }}
            id={`${id}-${index + 1}`}
            // The first box carries the field's label; the others say which digit they are.
            aria-label={index === 0 ? undefined : `Digit ${index + 1} of 6`}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            autoCapitalize="none"
            spellCheck={false}
            value={digit}
            onChange={(e) => change(index, e.target.value)}
            onKeyDown={(e) => keyDown(index, e)}
            onPaste={(e) => paste(index, e)}
            // Phone keyboards that don't name the key: the same digit typed again still moves on.
            onInput={(e) => {
              const data = (e.nativeEvent as InputEvent).data;
              if (data && /^\d$/.test(data) && data === digits[index])
                focus(index + 1);
            }}
            onFocus={(e) => e.target.select()}
            className={`text-ink-950 h-14 w-full min-w-0 rounded-xl border bg-white text-center text-2xl font-semibold shadow-[inset_0_1px_2px_rgb(10_31_51/0.04)] transition-[border-color,box-shadow] outline-none focus:ring-4 ${
              error
                ? "border-coral-500 focus:ring-coral-100"
                : "border-ink-200 focus:border-aqua-600 focus:ring-aqua-100"
            }`}
          />
        ))}
      </div>
      <input type="hidden" name={name} value={digits.join("")} />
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
