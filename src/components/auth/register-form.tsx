"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { submitAuthForm } from "@/lib/auth/client";
import { internationalPhone } from "@/lib/auth/phone";
import {
  EMAIL_MAX,
  NAME_MAX,
  PASSWORD_RULES,
  registerSchema,
  type AuthFormState,
} from "@/lib/auth/validation";
import { FormField } from "./form-field";
import { Notice } from "./notice";
import { PasswordChecklist } from "./password-checklist";
import { PhoneFields } from "./phone-fields";
import { SubmitButton } from "./submit-button";
import { useLiveValidation } from "./use-live-validation";

const RULE_MESSAGES = new Set<string>(
  PASSWORD_RULES.map((rule) => rule.message),
);

export function RegisterForm() {
  const router = useRouter();
  const [created, setCreated] = useState(false);
  const [state, action, pending] = useActionState<AuthFormState, FormData>(
    async (_previous, formData) => {
      // The server gets one international number ("+91 98765 43210") built from the country
      // code and the number typed next to it.
      const country = String(formData.get("phoneCountry") ?? "");
      const number = String(formData.get("phone") ?? "");
      const body = new FormData();
      for (const [key, value] of formData) {
        if (key !== "phoneCountry") body.append(key, value);
      }
      body.set("phone", internationalPhone(country, number) ?? number);
      const error = await submitAuthForm("/api/auth/register", body);
      // Re-filled as they typed them (the number without its country code).
      if (error) {
        return {
          ...error,
          values: { ...error.values, phoneCountry: country, phone: number },
        };
      }
      // Next they enter the code emailed to them. Until that page opens (or if the connection
      // drops on the way), the form says so with a way to continue.
      setCreated(true);
      router.push("/verify-email");
      return {};
    },
    {},
  );
  const { catchUp, ...form } = useLiveValidation(registerSchema, state, action);
  const [phoneCountry, setPhoneCountry] = useState(
    state.values?.phoneCountry ?? "",
  );
  const [phone, setPhone] = useState(state.values?.phone ?? "");
  const countryError = form.errorsFor("phoneCountry")?.[0];
  const phoneError = form.errorsFor("phone")?.[0];
  const passwordErrors = form.errorsFor("password");
  const termsError = form.errorsFor("acceptTerms")?.[0];
  // The password rules appear once they start on the password (or try to submit).
  const showRules = Boolean(
    form.valueOf("password") || form.isActive("password"),
  );

  // If the next page hasn't opened a few seconds after sign-up (the in-app navigation
  // occasionally stalls), load it directly. Leaving this page cancels the timer.
  useEffect(() => {
    if (!created) return;
    const timer = window.setTimeout(
      // A full page load on purpose: it's the fallback for when router.push stalls.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      () => window.location.assign("/verify-email"),
      4000,
    );
    return () => window.clearTimeout(timer);
  }, [created]);

  if (created) {
    return (
      <div className="space-y-4">
        <Notice tone="success">
          We&apos;ve emailed you a code. Enter it to confirm your email and
          create your account…
        </Notice>
        <a
          href="/verify-email"
          className="bg-aqua-700 hover:bg-ink-900 inline-flex min-h-11 w-full items-center justify-center rounded-full px-5 text-sm font-semibold text-white"
        >
          Enter the code
        </a>
      </div>
    );
  }

  return (
    // onSubmit validates first, then calls `action`, which posts the form to the backend API.
    <form
      action={action}
      onSubmit={form.onSubmit}
      ref={catchUp}
      onChange={form.onChange}
      onBlur={form.onBlur}
      noValidate
      className="space-y-4 short:space-y-3"
    >
      {state.code === "account_exists" ? (
        <AccountExists
          email={Boolean(state.errors?.email)}
          phone={Boolean(state.errors?.phone)}
        />
      ) : state.message ? (
        <Notice tone="error">{state.message}</Notice>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="firstName"
          label="First name"
          autoComplete="given-name"
          autoCapitalize="words"
          maxLength={NAME_MAX}
          defaultValue={state.values?.firstName}
          errors={form.errorsFor("firstName")}
        />
        <FormField
          id="lastName"
          label="Last name"
          autoComplete="family-name"
          autoCapitalize="words"
          maxLength={NAME_MAX}
          defaultValue={state.values?.lastName}
          errors={form.errorsFor("lastName")}
        />
      </div>
      <FormField
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        inputMode="email"
        autoCapitalize="none"
        spellCheck={false}
        maxLength={EMAIL_MAX}
        defaultValue={state.values?.email}
        errors={form.errorsFor("email")}
      />
      <PhoneFields
        id="phone"
        country={phoneCountry}
        number={phone}
        onCountryChange={(code) => {
          setPhoneCountry(code);
          form.touch("phoneCountry");
        }}
        onNumberChange={setPhone}
        error={
          countryError
            ? { field: "phoneCountry", message: countryError }
            : phoneError
              ? { field: "phone", message: phoneError }
              : null
        }
      />
      <div className="space-y-2">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="password"
            label="Password"
            type="password"
            autoComplete="new-password"
            // The checklist shows the rule messages, so only other errors (e.g. too common)
            // go below.
            errors={passwordErrors?.filter(
              (error) => !RULE_MESSAGES.has(error),
            )}
            invalid={Boolean(passwordErrors?.length)}
            describedById={showRules ? "password-rules" : undefined}
          />
          <FormField
            id="confirmPassword"
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            errors={form.errorsFor("confirmPassword")}
          />
        </div>
        {showRules && (
          <PasswordChecklist
            id="password-rules"
            inline
            value={form.valueOf("password")}
            showUnmet={form.isActive("password")}
          />
        )}
      </div>
      <div>
        <label className="text-ink-700 flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
          <input
            id="acceptTerms"
            name="acceptTerms"
            type="checkbox"
            value="true"
            aria-invalid={Boolean(termsError) || undefined}
            aria-describedby={termsError ? "acceptTerms-error" : undefined}
            className="accent-aqua-700 mt-0.5 size-[18px] shrink-0"
          />
          <span>
            I agree to the DentiVara{" "}
            {/* New tab, so the half-filled form isn't lost. */}
            <Link
              href="/terms"
              target="_blank"
              className="text-aqua-700 font-semibold underline underline-offset-2"
            >
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link
              href="/privacy"
              target="_blank"
              className="text-aqua-700 font-semibold underline underline-offset-2"
            >
              Privacy Policy
            </Link>
            .
          </span>
        </label>
        {termsError && (
          <p
            id="acceptTerms-error"
            className="text-coral-700 mt-1 text-[13px] leading-4"
          >
            {termsError}
          </p>
        )}
      </div>
      <label className="text-ink-700 -mt-1 flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
        {/* Optional and unticked to start with (consent must be given, not assumed): the user
            can tick it here or later on Profile. Account emails are sent either way. */}
        <input
          id="marketingEmails"
          name="marketingEmails"
          type="checkbox"
          value="true"
          className="accent-aqua-700 mt-0.5 size-[18px] shrink-0"
        />
        <span>
          Send me tips and updates by email (optional). You can turn this off
          any time on your Profile.
        </span>
      </label>
      <SubmitButton
        pending={pending}
        label="Create account"
        pendingLabel="Creating account…"
      />
    </form>
  );
}

/**
 * Shown above the form when the email or phone number already belongs to an account (the
 * fields themselves say which), with the way to log in instead.
 */
function AccountExists({ email, phone }: { email: boolean; phone: boolean }) {
  const what =
    email && phone
      ? "this email and phone number"
      : phone
        ? "this phone number"
        : "this email";
  return (
    <Notice tone="error">
      An account already exists with {what}.{" "}
      <Link
        href="/login"
        className="font-semibold underline underline-offset-2"
      >
        Log in instead
      </Link>
      {phone && !email ? ", or use a different phone number." : "."}
    </Notice>
  );
}
