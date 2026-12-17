import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/auth-card";
import { VerifyEmailForm } from "@/components/auth/verify-email-form";
import { homeFor } from "@/lib/admin/types";
import { getCurrentUser, pendingSignupEmail } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Confirm your email",
  robots: { index: false },
};

/**
 * After sign-up: the applicant enters the code emailed to them, and only then is their account
 * made. (Accounts made before sign-up waited for the code, still unconfirmed, confirm here too.)
 */
export default function VerifyEmailPage() {
  return (
    <AuthCard
      title="Confirm your email"
      subtitle="Enter the code we emailed you to finish creating your account."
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
  if (user) {
    if (user.emailVerified) redirect(homeFor(user.role));
    return <VerifyEmailForm email={user.email} />;
  }
  // No account yet: the sign-up waiting for its code in this browser.
  const email = await pendingSignupEmail();
  if (!email) redirect("/register");
  return <VerifyEmailForm email={email} pending />;
}
