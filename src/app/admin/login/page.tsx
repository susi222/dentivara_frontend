import { ArrowLeft, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { Notice } from "@/components/auth/notice";
import { ToothMark } from "@/components/layout/logo";

export const metadata: Metadata = { title: "Admin login" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** The admin login, separate from the applicant login (/login). */
export default function AdminLoginPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <main
      id="main"
      className="bg-deep relative flex min-h-screen flex-1 flex-col items-center justify-center overflow-hidden px-5 py-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-24 size-96 rounded-full bg-[#7fe0c4]/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-24 size-96 rounded-full bg-[#7fe0c4]/10 blur-3xl"
      />
      <div className="relative w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-3 text-white">
          <span className="from-aqua-400 to-aqua-700 grid size-11 place-items-center rounded-xl bg-gradient-to-br shadow-lg">
            <ToothMark className="size-6" />
          </span>
          <span className="font-display text-2xl">
            Denti<span className="italic">Vara</span>{" "}
            <span className="text-[#9be9d2]">Admin</span>
          </span>
        </div>
        <div className="rounded-[2rem] border border-white/10 bg-white p-6 shadow-2xl sm:p-9">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
            <ShieldCheck aria-hidden="true" className="size-3.5" />
            Admins only
          </span>
          <h1 className="font-display text-ink-950 mt-3 text-3xl font-semibold tracking-tight">
            Admin login
          </h1>
          <p className="text-ink-600 mt-1.5">
            Sign in with your admin or super admin account.
          </p>
          <div className="mt-7">
            <AdminLoginForm
              notice={
                <Suspense fallback={null}>
                  <StatusNotice searchParams={searchParams} />
                </Suspense>
              }
            />
          </div>
        </div>
        <p className="mt-6 text-center text-sm">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 font-semibold text-white/85 hover:text-white"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to the applicant login
          </Link>
        </p>
      </div>
    </main>
  );
}

async function StatusNotice({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  if (params.loggedOut) {
    return <Notice tone="success">You have been logged out.</Notice>;
  }
  return null;
}
