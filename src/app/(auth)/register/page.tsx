import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Create an account" };

export default function RegisterPage() {
  return (
    <AuthCard
      title="Create your account"
      subtitle="Sign up to explore dental schools, international dentist programs and side-by-side comparisons."
    >
      <RegisterForm />
      <p className="text-ink-600 text-center text-sm">
        Already have an account?{" "}
        <Link
          href="/login"
          className="text-aqua-700 font-semibold underline-offset-4 hover:underline"
        >
          Log in
        </Link>
      </p>
    </AuthCard>
  );
}
