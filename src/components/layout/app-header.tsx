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
import { SidebarToothArt } from "@/components/illustrations/images";
import {
  HeaderReadiness,
  SidebarReadiness,
} from "@/components/readiness/readiness-badge";
import { TermsUpdateNotice } from "@/components/legal/terms-update-notice";
import { Logo } from "./logo";
import { ProfileMenu } from "./profile-menu";

/**
 * The frame of every signed-in page. Wide screens: a dark teal sidebar with the sections and the
 * account menu. Phones and tablets: a top bar (menu, logo, account) and a tab bar along the
 * bottom. globals.css makes room for the sidebar and the tab bar next to the page content.
 */
export function AppHeader() {
  return (
    <>
      <aside
        data-app-sidebar
        className="bg-deep fixed inset-y-0 left-0 z-40 hidden w-60 flex-col overflow-hidden lg:flex"
      >
        <SidebarDecoration />
        {/* Only on tall screens: on shorter ones it would sit behind the links. */}
        <SidebarToothArt className="pointer-events-none absolute bottom-24 left-1/2 hidden w-32 -translate-x-1/2 opacity-90 [@media(min-height:840px)]:block" />
        <div className="relative px-6 pt-7 pb-6">
          <Logo onDark />
        </div>
        <div className="relative">
          <SidebarReadiness />
        </div>
        <div className="relative flex-1 overflow-y-auto">
          {/* The current URL isn't known while pages with dynamic params are prerendered. */}
          <Suspense fallback={<SidebarLinks />}>
            <SidebarNav />
          </Suspense>
        </div>
        <div className="relative p-4">
          <Suspense
            fallback={<span className="block h-14 rounded-full bg-white/10" />}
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
            <Logo />
          </div>
          <div className="flex shrink-0 items-center gap-x-3">
            <HeaderReadiness />
            <Suspense
              fallback={<span className="bg-ink-100 size-9 rounded-full" />}
            >
              <UserMenu placement="header" />
            </Suspense>
          </div>
        </div>
      </header>

      <Suspense fallback={<TabBarLinks />}>
        <TabBar />
      </Suspense>

      <Suspense fallback={null}>
        <TermsGate />
      </Suspense>
    </>
  );
}

async function UserMenu({ placement }: { placement: "header" | "sidebar" }) {
  const user = await getCurrentUser();
  if (!user) return null;
  return (
    <ProfileMenu name={user.name} email={user.email} placement={placement} />
  );
}

/** Asks an applicant to agree to the updated terms if they agreed to an older version. */
async function TermsGate() {
  const user = await getCurrentUser();
  if (!user || user.termsUpToDate) return null;
  return <TermsUpdateNotice />;
}

/** Soft light waves behind the sidebar links. Decorative only. */
function SidebarDecoration() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 900"
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none absolute inset-0 size-full"
    >
      <defs>
        <linearGradient id="sb-wave" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7fe0c4" stopOpacity="0.28" />
          <stop offset="1" stopColor="#7fe0c4" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M-40,560 C40,520 120,600 280,520 L280,900 L-40,900 Z"
        fill="url(#sb-wave)"
      />
      <path
        d="M-40,640 C60,600 150,690 280,610"
        stroke="#9be9d2"
        strokeOpacity="0.25"
        strokeWidth="1.5"
        fill="none"
      />
      <path
        d="M-40,700 C70,660 140,760 280,690"
        stroke="#9be9d2"
        strokeOpacity="0.18"
        strokeWidth="1.5"
        fill="none"
      />
    </svg>
  );
}
