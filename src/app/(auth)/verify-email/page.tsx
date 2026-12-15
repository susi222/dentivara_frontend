import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/auth-card";
import { VerifyEmailForm } from "@/components/auth/verify-email-form";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Confirm your email",
  robots: { index: false },
};

/** After sign-up: the applicant enters the code emailed to them before using the app. */
export default function VerifyEmailPage() {
  return (
    <AuthCard
      title="Confirm your email"
      subtitle="One last step before your dashboard opens."
    >
      <Suspense
        fallback={
          <div className="bg-ink-100/60 h-64 animate-pulse rounded-xl" />
        }
      >
        <VerifyEmail />
      </Suspense>
    </AuthCard>
  );
}

async function VerifyEmail() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=%2Fverify-email");
  if (user.emailVerified) {
    redirect(user.role === "user" ? "/dashboard" : "/admin");
  }
  return <VerifyEmailForm email={user.email} />;
}
