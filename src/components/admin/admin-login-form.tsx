"use client";

import { LockKeyhole, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, type ReactNode } from "react";
import { FormField } from "@/components/auth/form-field";
import { Notice } from "@/components/auth/notice";
import { SubmitButton } from "@/components/auth/submit-button";
import { useLiveValidation } from "@/components/auth/use-live-validation";
import { submitAuthForm } from "@/lib/auth/client";
import { loginSchema, type AuthFormState } from "@/lib/auth/validation";

/** Sign-in for admins and super admins (POST /api/auth/admin/login), then the admin area. */
export function AdminLoginForm({ notice }: { notice?: ReactNode }) {
  const router = useRouter();
  const [state, action, pending] = useActionState<AuthFormState, FormData>(
    async (_previous, formData) => {
      const error = await submitAuthForm("/api/auth/admin/login", formData);
      if (error) return error;
      router.push("/admin");
      return {};
    },
    {},
  );
  const { catchUp, ...form } = useLiveValidation(loginSchema, state, action);

  return (
    <form
      action={action}
      onSubmit={form.onSubmit}
      ref={catchUp}
      onChange={form.onChange}
      onBlur={form.onBlur}
      noValidate
      className="space-y-5"
    >
      {state.code === "not_admin" ? (
        <Notice tone="error">
          {state.message}{" "}
          <Link
            href="/login"
            className="font-semibold underline underline-offset-2"
          >
            Use the applicant login
          </Link>
        </Notice>
      ) : state.message ? (
        <Notice tone="error">{state.message}</Notice>
      ) : (
        notice
      )}
      <FormField
        id="email"
        label="Admin email"
        type="email"
        autoComplete="email"
        icon={Mail}
        defaultValue={state.values?.email}
        errors={form.errorsFor("email")}
      />
      <FormField
        id="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        icon={LockKeyhole}
        errors={form.errorsFor("password")}
      />
      <SubmitButton
        pending={pending}
        label="Sign in to admin"
        pendingLabel="Signing in…"
      />
    </form>
  );
}
