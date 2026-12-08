import { Suspense } from "react";
import { ToothMark } from "@/components/layout/logo";
import { ProfileMenu } from "@/components/layout/profile-menu";
import { getCurrentUser } from "@/lib/auth/session";
import {
  AdminMobileMenu,
  AdminMobileNav,
  AdminSidebarLinks,
  AdminSidebarNav,
} from "./admin-nav";

const ACCOUNT = { href: "/admin/account", label: "My account" };
const LOGOUT_TO = "/admin/login?loggedOut=1";

function AdminBrand() {
  return (
    <span className="inline-flex items-center gap-2.5 text-white">
      <span
        aria-hidden="true"
        className="from-aqua-400 to-aqua-700 flex size-9 items-center justify-center rounded-xl bg-gradient-to-br shadow-sm"
      >
        <ToothMark className="size-5" />
      </span>
      <span className="font-display text-xl leading-tight">
        Denti<span className="italic">Vara</span>
        <span className="block font-sans text-[11px] font-semibold tracking-[0.18em] text-[#9be9d2] uppercase">
          Admin
        </span>
      </span>
    </span>
  );
}

/**
 * The frame of the admin area: a dark sidebar with Users, Admins (super admins) and My account
 * on wide screens, a dark top bar with a menu on phones and tablets.
 */
export function AdminHeader() {
  return (
    <>
      <aside
        data-app-sidebar
        className="bg-deep fixed inset-y-0 left-0 z-40 hidden w-60 flex-col lg:flex"
      >
        <div className="px-6 pt-7 pb-8">
          <AdminBrand />
        </div>
        <div className="flex-1 overflow-y-auto">
          <Suspense fallback={<AdminSidebarLinks superAdmin={false} />}>
            <SidebarForUser />
          </Suspense>
        </div>
        <div className="p-4">
          <Suspense
            fallback={<span className="block h-14 rounded-full bg-white/10" />}
          >
            <Menu placement="sidebar" />
          </Suspense>
        </div>
      </aside>
      <header className="bg-deep sticky top-0 z-30 lg:hidden">
        <div className="relative flex min-h-16 items-center justify-between gap-4 px-5 py-2.5 sm:px-8">
          <div className="flex items-center gap-2">
            <Suspense fallback={<AdminMobileMenu superAdmin={false} />}>
              <MobileForUser />
            </Suspense>
            <AdminBrand />
          </div>
          <Suspense
            fallback={<span className="size-9 rounded-full bg-white/10" />}
          >
            <Menu placement="header" />
          </Suspense>
        </div>
      </header>
    </>
  );
}

async function SidebarForUser() {
  const user = await getCurrentUser();
  return <AdminSidebarNav superAdmin={user?.role === "super_admin"} />;
}

async function MobileForUser() {
  const user = await getCurrentUser();
  return <AdminMobileNav superAdmin={user?.role === "super_admin"} />;
}

async function Menu({ placement }: { placement: "header" | "sidebar" }) {
  const user = await getCurrentUser();
  if (!user) return null;
  return (
    <ProfileMenu
      name={user.name}
      email={user.email}
      placement={placement === "sidebar" ? "sidebar" : "darkHeader"}
      account={ACCOUNT}
      logoutTo={LOGOUT_TO}
    />
  );
}
