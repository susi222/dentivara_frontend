import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Create an account" };

export default function RegisterPage() {
  return (
    <AuthCard
      compact
      title="Create your account"
      // Short, so it stays on one line and the form fits without scrolling.
      subtitle={
        <>
          Explore and compare dental programs. Already have an account?{" "}
          <Link
            href="/login"
            className="text-aqua-700 font-semibold underline-offset-4 hover:underline"
          >
            Log in
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthCard>
  );
}
