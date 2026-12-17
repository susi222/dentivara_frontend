import { ShieldAlert } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { homeFor, isAdminRole, type Role } from "@/lib/admin/types";
import { getCurrentUser } from "@/lib/auth/session";

/**
 * Shows the admin page only to admins and super admins; anyone else sees a short message. (The
 * backend refuses the data too, so this is for a friendly page, not the only check.)
 */
export async function AdminGate({
  children,
}: {
  children: (viewer: { id: string; role: Role }) => ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!isAdminRole(user.role)) {
    return (
      <div className="border-ink-100 mx-auto max-w-lg rounded-3xl border bg-white p-8 text-center shadow-[0_16px_40px_-24px_rgb(11_53_80/0.5)]">
        <span className="bg-coral-100 text-coral-700 mx-auto grid size-12 place-items-center rounded-full">
          <ShieldAlert aria-hidden="true" className="size-6" />
        </span>
        <h1 className="font-display text-ink-950 mt-4 text-2xl font-semibold">
          Admins only
        </h1>
        <p className="text-ink-700 mt-2">
          You don&apos;t have access to this page.
        </p>
        <Link
          href={homeFor(user.role)}
          className="bg-aqua-700 hover:bg-ink-900 mt-5 inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold text-white"
        >
          Go to your home page
        </Link>
      </div>
    );
  }
  return <>{children({ id: user.id, role: user.role as Role })}</>;
}
