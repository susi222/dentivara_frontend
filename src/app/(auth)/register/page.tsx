import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/auth-card";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Create an account",
  alternates: { canonical: "/register" },
};

export default function RegisterPage() {
  return (
    <AuthCard
      title="Create your account"
      subtitle="Compare U.S. dental programs for international dentists."
      switchTo={{
        prompt: "Already have an account?",
        label: "Log in",
        href: "/login",
      }}
    >
      <RegisterForm />
    </AuthCard>
  );
}
