import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/login-form";
import { Notice } from "@/components/auth/notice";
import { legal } from "@/content/legal";

export const metadata: Metadata = { title: "Log in" };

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
    >
      <LoginForm
        notice={
          <Suspense fallback={null}>
            <StatusNotice searchParams={searchParams} />
          </Suspense>
        }
      />
      <p className="text-ink-600 text-center text-sm">
        New to DentiVara?{" "}
        <Link
          href="/register"
          className="text-aqua-700 font-semibold underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
      <p className="border-ink-100 border-t pt-5 text-center text-sm">
        <Link
          href="/admin/login"
          className="text-ink-700 hover:text-aqua-700 inline-flex items-center gap-1.5 font-semibold"
        >
          <ShieldCheck aria-hidden="true" className="size-4" />
          Admin? Sign in here
          <span aria-hidden="true">→</span>
        </Link>
      </p>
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
  if (params.loggedOut) {
    return <Notice tone="success">You have been logged out.</Notice>;
  }
  return null;
}
