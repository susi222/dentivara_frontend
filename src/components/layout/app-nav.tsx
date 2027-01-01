"use client";

import {
  Bookmark,
  ClipboardList,
  Gem,
  GraduationCap,
  LayoutDashboard,
  ListChecks,
  Menu,
  MessageSquareText,
  Scale,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type AppLink = {
  href: string;
  label: string;
  /** Short label for the phone tab bar. */
  short: string;
  icon: LucideIcon;
  sections: string[];
  /** Only shown to admins and super admins. */
  adminOnly?: boolean;
};

const appLinks: AppLink[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    short: "Home",
    icon: LayoutDashboard,
    sections: ["/dashboard"],
  },
  // School details belong to the "Schools" section.
  {
    href: "/schools",
    label: "Schools",
    short: "Schools",
    icon: GraduationCap,
    sections: ["/schools"],
  },
  {
    href: "/saved",
    label: "Saved",
    short: "Saved",
    icon: Bookmark,
    sections: ["/saved"],
  },
  {
    href: "/compare",
    label: "Compare",
    short: "Compare",
    icon: Scale,
    sections: ["/compare"],
  },
  {
    href: "/applications",
    label: "Apply & Track",
    short: "Apply",
    icon: ClipboardList,
    sections: ["/applications"],
  },
  {
    href: "/interview-prep",
    label: "Interview Prep",
    short: "Interview",
    icon: MessageSquareText,
    sections: ["/interview-prep"],
  },
  {
    href: "/preparation",
    label: "My Requirements",
    short: "Requirements",
    icon: ListChecks,
    sections: ["/preparation"],
  },
  {
    href: "/profile",
    label: "Profile",
    short: "Profile",
    icon: UserRound,
    sections: ["/profile"],
  },
  {
    href: "/plan",
    label: "My plan",
    short: "Plan",
    icon: Gem,
    sections: ["/plan"],
  },
];

/** The links a user can see: the Admin link only for admins. */
function visibleLinks(showAdmin: boolean) {
  return appLinks.filter((link) => showAdmin || !link.adminOnly);
}

function isCurrent(link: AppLink, pathname?: string | null) {
  return (
    !!pathname &&
    link.sections.some(
      (section) => pathname === section || pathname.startsWith(`${section}/`),
    )
  );
}

/** Wide screens: the sidebar's links; the current section is highlighted. */
export function SidebarNav({ showAdmin = false }: { showAdmin?: boolean }) {
  const pathname = usePathname();
  return <SidebarLinks pathname={pathname} showAdmin={showAdmin} />;
}

/**
 * The sidebar links themselves. With no pathname (the Suspense fallback rendered before the URL
 * is known), nothing is highlighted.
 */
export function SidebarLinks({
  pathname,
  showAdmin = false,
}: {
  pathname?: string | null;
  showAdmin?: boolean;
}) {
  return (
    <nav aria-label="App" className="px-4">
      <ul className="space-y-1.5">
        {visibleLinks(showAdmin).map((link) => {
          const current = isCurrent(link, pathname);
          const Icon = link.icon;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={current ? "page" : undefined}
                className={`relative flex min-h-12 items-center gap-3 rounded-2xl px-4 text-[15px] transition-colors ${
                  current
                    ? "text-ink-950 bg-white font-bold shadow-[0_6px_18px_-10px_rgb(11_53_80/0.45)]"
                    : "text-ink-700 hover:text-ink-950 font-medium hover:bg-white/60"
                }`}
              >
                {/* The current page: a white card with bold dark text and a thin line, not a block of
                    colour (hovering another link only tints it). */}
                {current && (
                  <span
                    aria-hidden="true"
                    className="bg-aqua-600 absolute inset-y-3 left-0 w-1 rounded-full"
                  />
                )}
                <Icon
                  aria-hidden="true"
                  className={`size-5 shrink-0 ${current ? "text-aqua-700" : "text-ink-600"}`}
                />
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Phones and tablets: the main sections as a tab bar along the bottom of the screen. */
export function TabBar() {
  const pathname = usePathname();
  return <TabBarLinks pathname={pathname} />;
}

export function TabBarLinks({ pathname }: { pathname?: string | null }) {
  // Compare, Profile and My plan are in the menu; the bar keeps the six main sections.
  const links = appLinks.filter(
    (link) =>
      !["/compare", "/profile", "/plan"].includes(link.href) && !link.adminOnly,
  );
  return (
    <nav
      aria-label="Sections"
      className="border-ink-100 fixed inset-x-0 bottom-0 z-40 border-t bg-white/95 px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] shadow-[0_-10px_30px_-18px_rgb(11_31_51/0.35)] backdrop-blur lg:hidden"
    >
      <ul className="mx-auto grid max-w-xl grid-cols-[repeat(6,auto)] gap-1 max-[359px]:gap-0">
        {links.map((link) => {
          const current = isCurrent(link, pathname);
          const Icon = link.icon;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={current ? "page" : undefined}
                className={`relative flex min-h-13 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-xs leading-tight max-[359px]:px-0.5 max-[359px]:text-[10px] ${
                  current
                    ? "text-ink-950 font-bold"
                    : "text-ink-600 hover:text-ink-900 font-medium"
                }`}
              >
                {/* The current section: bold dark text and a short line, like the sidebar. */}
                {current && (
                  <span
                    aria-hidden="true"
                    className="bg-aqua-600 absolute top-0 left-1/2 h-1 w-6 -translate-x-1/2 rounded-full"
                  />
                )}
                <Icon
                  aria-hidden="true"
                  className={`size-5 ${current ? "text-aqua-700" : ""}`}
                />
                {link.short}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Phones and tablets: every section behind a menu button. It closes when the page changes. */
export function MobileNav({ showAdmin = false }: { showAdmin?: boolean }) {
  const pathname = usePathname();
  return (
    <MobileNavMenu key={pathname} pathname={pathname} showAdmin={showAdmin} />
  );
}

export function MobileNavMenu({
  pathname,
  showAdmin = false,
}: {
  pathname?: string | null;
  showAdmin?: boolean;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="app-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
        className="text-ink-900 hover:bg-ink-100 -ml-2 inline-flex size-11 items-center sm:size-10 justify-center rounded-full"
      >
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
      {open && (
        <nav
          id="app-menu"
          aria-label="App"
          className="border-ink-100 absolute inset-x-0 top-full z-40 border-b bg-white px-4 pt-2 pb-4 shadow-[0_16px_30px_-18px_rgb(11_31_51/0.35)]"
        >
          <ul className="flex flex-col">
            {visibleLinks(showAdmin).map((link) => {
              const current = isCurrent(link, pathname);
              const Icon = link.icon;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={current ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3 py-3 text-base font-medium ${
                      current
                        ? "bg-aqua-50 text-aqua-700 font-semibold"
                        : "text-ink-900 hover:bg-ink-100"
                    }`}
                  >
                    <Icon aria-hidden="true" className="size-5" />
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}
