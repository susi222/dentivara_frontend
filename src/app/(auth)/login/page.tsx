import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/login-form";
import { Notice } from "@/components/auth/notice";
import { legal } from "@/content/legal";

export const metadata: Metadata = {
  title: "Log in",
  alternates: { canonical: "/login" },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function LoginPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <AuthCard
      title="Welcome back"
      subtitle="Log in to browse and compare U.S. dental schools."
      switchTo={{
        prompt: "New to DentiVara?",
        label: "Create an account",
        href: "/register",
      }}
    >
      <LoginForm
        notice={
          <Suspense fallback={null}>
            <StatusNotice searchParams={searchParams} />
          </Suspense>
        }
      />
      <details className="group text-ink-600 text-sm">
        <summary className="text-ink-700 hover:text-aqua-700 -my-2.5 flex min-h-11 cursor-pointer list-none items-center justify-center gap-1 font-semibold [&::-webkit-details-marker]:hidden">
          Forgot which email you used?
          <ChevronDown
            aria-hidden="true"
            className="size-4 transition-transform group-open:rotate-180"
          />
        </summary>
        <p className="border-ink-100 bg-aqua-50/50 mt-3 rounded-xl border p-3 leading-relaxed">
          Your username is the email address you signed up with. Try the
          addresses you use most with{" "}
          <Link
            href="/forgot-password"
            className="text-aqua-700 font-semibold underline-offset-4 hover:underline"
          >
            Forgot password
          </Link>
          : a code arrives only at the one that has an account. Still stuck?
          Email{" "}
          <a
            href={`mailto:${legal.supportEmail}`}
            className="text-aqua-700 font-semibold underline-offset-4 hover:underline"
          >
            {legal.supportEmail}
          </a>{" "}
          with your name and we&apos;ll help.
        </p>
      </details>
    </AuthCard>
  );
}

/** Confirmation after logout or account deletion (read from the URL, so it streams in). */
async function StatusNotice({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  if (params.deleted) {
    // ?deleted=2027-01-07: the day the account is deleted for good.
    const day = String(params.deleted);
    const date = /^\d{4}-\d{2}-\d{2}$/.test(day)
      ? new Date(`${day}T12:00:00Z`).toLocaleDateString("en-US", {
          day: "numeric",
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        })
      : null;
    return (
      <Notice tone="success">
        Your account is closed. It and all its data will be deleted for good{" "}
        {date ? `on ${date}` : `in ${legal.deletionGraceDays} days`}. Changed
        your mind? Log in before then to keep it.
      </Notice>
    );
  }
  if (params.reset) {
    return (
      <Notice tone="success">
        Your password has been changed. Log in with your new password.
      </Notice>
    );
  }
  if (params.loggedOut) {
    return <Notice tone="success">You have been logged out.</Notice>;
  }
  return null;
}
