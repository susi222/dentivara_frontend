"use client";

import {
  startTransition,
  useCallback,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type FormEvent,
} from "react";
import { z } from "zod";
import type { AuthField, AuthFormState } from "@/lib/auth/validation";

type FieldErrors = Partial<Record<AuthField, string[]>>;

function fieldName(target: EventTarget): AuthField | null {
  return (target instanceof HTMLInputElement ||
    target instanceof HTMLSelectElement) &&
    target.name
    ? (target.name as AuthField)
    : null;
}

/**
 * Real-time form validation with the same rules the backend uses.
 * - A field's errors appear once the user has typed in it or left it, and update on every keystroke.
 * - Submitting validates everything first; the form is only sent to the API when it is valid.
 * - Server errors (e.g. "email already exists") stay visible until that field is edited.
 * - Anything typed before the page finished loading (a slow phone) is picked up once it has.
 * The backend still validates every submission, so these checks are a convenience, not security.
 * Pass `catchUp` as the <form>'s ref.
 */
export function useLiveValidation(
  schema: z.ZodType,
  serverState: AuthFormState,
  action: (formData: FormData) => void,
) {
  const [active, setActive] = useState<ReadonlySet<AuthField>>(new Set());
  const [clientErrors, setClientErrors] = useState<FieldErrors>({});
  const [values, setValues] = useState<Partial<Record<AuthField, string>>>({});
  // Which server response each field was last edited after, to know when to hide server errors.
  const [editedAfter, setEditedAfter] = useState<
    Partial<Record<AuthField, AuthFormState>>
  >({});

  function validate(form: HTMLFormElement): boolean {
    const current = Object.fromEntries(new FormData(form)) as Partial<
      Record<AuthField, string>
    >;
    setValues(current);
    const result = schema.safeParse(current);
    setClientErrors(
      result.success
        ? {}
        : (z.flattenError(result.error).fieldErrors as FieldErrors),
    );
    return result.success;
  }

  function activate(name: AuthField) {
    setActive((current) =>
      current.has(name) ? current : new Set(current).add(name),
    );
  }

  // Before the page's JavaScript has loaded, typing changes the fields without telling React.
  // When the form is attached (just after loading), treat whatever is already there as typed,
  // so the checks catch up straight away instead of at the next key press.
  const formRef = useRef<HTMLFormElement | null>(null);
  const catchUp = useCallback((form: HTMLFormElement | null) => {
    formRef.current = form;
    if (!form) return;
    const typed = Array.from(form.elements)
      .filter(
        (el): el is HTMLInputElement | HTMLSelectElement =>
          el instanceof HTMLInputElement || el instanceof HTMLSelectElement,
      )
      .filter(
        (el) =>
          el.name &&
          (el instanceof HTMLInputElement && el.type === "checkbox"
            ? el.checked
            : el.value),
      )
      .map((el) => el.name as AuthField);
    if (typed.length === 0) return;
    setActive(new Set(typed));
    validate(form);
    // Runs once per form; validate only uses state setters and the fixed schema.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    catchUp,
    onChange(event: ChangeEvent<HTMLFormElement>) {
      const name = fieldName(event.target);
      if (!name) return;
      activate(name);
      setEditedAfter((current) => ({ ...current, [name]: serverState }));
      validate(event.currentTarget);
    },
    onBlur(event: FocusEvent<HTMLFormElement>) {
      const name = fieldName(event.target);
      if (!name) return;
      activate(name);
      validate(event.currentTarget);
    },
    onSubmit(event: FormEvent<HTMLFormElement>) {
      event.preventDefault();
      const form = event.currentTarget;
      const names = Array.from(form.elements)
        .map(fieldName)
        .filter((name): name is AuthField => name !== null);
      setActive(new Set(names));
      if (!validate(form)) return;
      // Calling the action ourselves (instead of the native submit) keeps what the user typed.
      const formData = new FormData(form);
      startTransition(() => action(formData));
    },
    /**
     * For fields set without typing (e.g. the phone's Country list): checks the form again,
     * once the new value is on the page, and shows that field's messages.
     */
    touch(name: AuthField) {
      setTimeout(() => {
        if (!formRef.current) return;
        activate(name);
        setEditedAfter((current) => ({ ...current, [name]: serverState }));
        validate(formRef.current);
      }, 0);
    },
    /** Latest typed value of a field (for live UI such as the password checklist). */
    valueOf(name: AuthField): string {
      return values[name] ?? "";
    },
    /** True once the user has typed in or left the field, or tried to submit. */
    isActive(name: AuthField): boolean {
      return active.has(name);
    },
    errorsFor(name: AuthField): string[] | undefined {
      const serverErrors = serverState.errors?.[name];
      if (serverErrors && editedAfter[name] !== serverState)
        return serverErrors;
      return active.has(name) ? clientErrors[name] : undefined;
    },
  };
}
