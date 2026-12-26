"use client";

import {
  History,
  KeyRound,
  LayoutDashboard,
  Menu,
  ShieldCheck,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type AdminLink = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Matches the current page. */
  current: (path: string) => boolean;
  superOnly?: boolean;
};

const adminLinks: AdminLink[] = [
  {
    href: "/admin/overview",
    label: "Overview",
    icon: LayoutDashboard,
    current: (p) => p.startsWith("/admin/overview"),
    superOnly: true,
  },
  {
    href: "/admin",
    label: "Users",
    icon: Users,
    current: (p) => p === "/admin" || p.startsWith("/admin/users"),
  },
  {
    href: "/admin/staff",
    label: "Admins",
    icon: ShieldCheck,
    current: (p) => p.startsWith("/admin/staff"),
    superOnly: true,
  },
  {
    href: "/admin/activity",
    label: "Activity",
    icon: History,
    current: (p) => p.startsWith("/admin/activity"),
    superOnly: true,
  },
  {
    href: "/admin/account",
    label: "My account",
    icon: KeyRound,
    current: (p) => p.startsWith("/admin/account"),
  },
];

function links(superAdmin: boolean) {
  return adminLinks.filter((link) => superAdmin || !link.superOnly);
}

/** The admin sidebar's links (wide screens), with the current page highlighted. */
export function AdminSidebarNav({ superAdmin }: { superAdmin: boolean }) {
  const pathname = usePathname() ?? "";
  return <AdminSidebarLinks superAdmin={superAdmin} pathname={pathname} />;
}

/**
 * The links themselves. With no pathname (the placeholder shown before the page is known),
 * nothing is highlighted.
 */
export function AdminSidebarLinks({
  superAdmin,
  pathname = "",
}: {
  superAdmin: boolean;
  pathname?: string;
}) {
  return (
    <nav aria-label="Admin" className="px-4">
      <ul className="space-y-1.5">
        {links(superAdmin).map((link) => {
          const current = Boolean(pathname) && link.current(pathname);
          const Icon = link.icon;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={current ? "page" : undefined}
                className={`relative flex min-h-12 items-center gap-3 rounded-2xl px-4 text-[15px] transition-colors ${
                  current
                    ? "text-ink-950 bg-white/70 font-bold"
                    : "text-ink-700 hover:text-ink-950 font-medium hover:bg-white/70"
                }`}
              >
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

/** Phones and tablets: the admin links behind a menu button. It closes when the page changes. */
export function AdminMobileNav({ superAdmin }: { superAdmin: boolean }) {
  const pathname = usePathname() ?? "";
  return (
    <AdminMobileMenu
      key={pathname}
      superAdmin={superAdmin}
      pathname={pathname}
    />
  );
}

export function AdminMobileMenu({
  superAdmin,
  pathname = "",
}: {
  superAdmin: boolean;
  pathname?: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="admin-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
        className="text-ink-900 hover:bg-ink-100 -ml-2 inline-flex size-10 items-center justify-center rounded-full"
      >
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
      {open && (
        <nav
          id="admin-menu"
          aria-label="Admin"
          className="border-ink-100 absolute inset-x-0 top-full z-40 border-b bg-white px-4 pt-2 pb-4 shadow-lg"
        >
          <ul className="flex flex-col">
            {links(superAdmin).map((link) => {
              const current = Boolean(pathname) && link.current(pathname);
              const Icon = link.icon;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={current ? "page" : undefined}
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
