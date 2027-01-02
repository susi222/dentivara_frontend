import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth/session";
import {
  MobileNav,
  MobileNavMenu,
  SidebarLinks,
  SidebarNav,
  TabBar,
  TabBarLinks,
} from "./app-nav";
import {
  HeaderReadiness,
  SidebarReadiness,
} from "@/components/readiness/readiness-badge";
import { TermsUpdateNotice } from "@/components/legal/terms-update-notice";
import { UpgradePrompt } from "@/components/plans/upgrade-prompt";
import { PlanSync } from "@/components/plans/use-plan";
import { PlanBadge } from "@/components/plans/plan-badge";
import { Logo } from "./logo";
import { ProfileMenu } from "./profile-menu";

/**
 * The frame of every signed-in page. Wide screens: a light sidebar (a soft sky-blue tint with dark text, so the
 * words stand out rather than the colour) with the sections and the
 * account menu. Phones and tablets: a top bar (menu, logo, account) and a tab bar along the
 * bottom. globals.css makes room for the sidebar and the tab bar next to the page content.
 * The dashboard shows the requirements score itself, so it passes showReadiness={false}.
 */
export function AppHeader({
  showReadiness = true,
}: { showReadiness?: boolean } = {}) {
  return (
    <>
      <aside
        data-app-sidebar
        className="border-aqua-100 from-aqua-50 to-aqua-100 fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r bg-gradient-to-b lg:flex"
      >
        <div className="relative px-6 pt-7 pb-6">
          <Logo />
        </div>
        {showReadiness && (
          <div className="relative">
            <SidebarReadiness />
          </div>
        )}
        <div className="relative flex-1 overflow-y-auto">
          {/* The current URL isn't known while pages with dynamic params are prerendered. */}
          <Suspense fallback={<SidebarLinks />}>
            <SidebarNav />
          </Suspense>
        </div>
        <div className="relative p-4">
          <Suspense
            fallback={<span className="bg-ink-100 block h-14 rounded-2xl" />}
          >
            <UserMenu placement="sidebar" />
          </Suspense>
        </div>
      </aside>

      <header
        data-app-topbar
        className="border-ink-100 sticky top-0 z-30 border-b bg-white/90 backdrop-blur lg:hidden"
      >
        <div className="relative mx-auto flex min-h-16 w-full max-w-6xl items-center justify-between gap-x-4 px-5 py-2.5 sm:px-8">
          <div className="flex min-w-0 items-center gap-x-2">
            <Suspense fallback={<MobileNavMenu />}>
              <MobileNav />
            </Suspense>
            <Logo narrow />
          </div>
          <div className="flex shrink-0 items-center gap-x-3">
            <Suspense fallback={null}>
              <CurrentPlan placement="header" />
            </Suspense>
            {showReadiness && <HeaderReadiness />}
            <Suspense
              fallback={<span className="bg-ink-100 size-9 rounded-full" />}
            >
              <UserMenu placement="header" />
            </Suspense>
          </div>
        </div>
      </header>

      {/* Wide screens have no top bar: the plan stays in the top-right corner while the page
          scrolls (below dialogs, which open on top of everything). */}
      <div className="fixed top-4 right-6 z-20 hidden items-center gap-3 lg:flex">
        {/* Pages can put a button here, beside the plan (My plan's "View cart"). */}
        <div id="corner-slot" className="contents" />
        <Suspense fallback={null}>
          <CurrentPlan placement="corner" />
        </Suspense>
      </div>

      <Suspense fallback={<TabBarLinks />}>
        <TabBar />
      </Suspense>

      <Suspense fallback={null}>
        <TermsGate />
      </Suspense>
      <Suspense fallback={null}>
        <PlanState />
      </Suspense>
      <UpgradePrompt />
    </>
  );
}

async function UserMenu({ placement }: { placement: "header" | "sidebar" }) {
  const user = await getCurrentUser();
  if (!user) return null;
  return (
    <ProfileMenu
      name={user.name}
      email={user.email}
      plan={user.role === "user" ? user.plan : undefined}
      placement={placement}
    />
  );
}

/** The applicant's plan badge (staff have no plan). The phone top bar has room for its name only. */
async function CurrentPlan({ placement }: { placement: "header" | "corner" }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "user") return null;
  if (placement === "corner") return <PlanBadge plan={user.plan} large />;
  return (
    <>
      <span className="sm:hidden">
        <PlanBadge plan={user.plan} compact />
      </span>
      <span className="hidden sm:inline-flex">
        <PlanBadge plan={user.plan} />
      </span>
    </>
  );
}

/** Tells the page whether the Free plan's limits apply (applicants on Free only). */
async function PlanState() {
  const user = await getCurrentUser();
  return <PlanSync limited={user?.role === "user" && user.plan === "free"} />;
}

/** Asks an applicant to agree to the updated terms if they agreed to an older version. */
async function TermsGate() {
  const user = await getCurrentUser();
  if (!user || user.termsUpToDate) return null;
  return <TermsUpdateNotice />;
}
