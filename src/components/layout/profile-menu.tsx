"use client";

import { ChevronDown, ChevronsUpDown, Gem } from "lucide-react";
import Link from "next/link";
import { PLAN_NAMES, type PlanId } from "@/content/plans";
import { useEffect, useId, useRef, useState } from "react";
import { LogoutButton } from "./logout-button";

/** "Susmita Bhumireddy" -> "SB"; a single name gives one letter. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return (first + last).toUpperCase();
}

/**
 * Avatar button in the header. Opens a small menu with the signed-in user's name, email and
 * a Log out action (the profile link is in the main navigation). Closes on Escape, on a click outside, or when focus leaves the menu.
 */
export function ProfileMenu({
  name,
  email,
  plan,
  placement = "header",
  logoutTo,
}: {
  name: string;
  email: string;
  /** An applicant's plan, shown with a link to My plan; staff have none. */
  plan?: PlanId;
  /** Where to go after logging out. */
  logoutTo?: string;
  /**
   * "sidebar": a wide button at the foot of the dark sidebar; the menu opens upwards and is
   * exactly as wide as the button, so it never hangs over the page.
   * "darkHeader": a small light button on a dark top bar.
   */
  placement?: "header" | "sidebar" | "darkHeader";
}) {
  const inSidebar = placement === "sidebar";
  const onDark = placement === "darkHeader";
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    // Move focus into the menu so keyboard users land on "Log out".
    menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className="relative"
      onBlur={(event) => {
        // Close when focus moves to something outside the menu (Tab away). Safari doesn't
        // focus a button when it is tapped, so tapping "Log out" blurs the menu with no new
        // target: closing then would remove the button before the tap reaches it. Taps
        // outside the menu are handled by onPointerDown above.
        const next = event.relatedTarget as Node | null;
        if (next && !rootRef.current?.contains(next)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`Account menu for ${name}`}
        className={
          inSidebar
            ? `text-ink-950 flex w-full items-center gap-2.5 rounded-2xl p-2.5 ring-1 transition-colors ring-inset ${
                open
                  ? "bg-ink-100 ring-ink-200"
                  : "ring-aqua-100 bg-white/80 hover:bg-white"
              }`
            : onDark
              ? "flex items-center gap-1.5 rounded-full p-1 pr-2 text-white transition-colors hover:bg-white/10"
              : "hover:bg-ink-100 flex items-center gap-1.5 rounded-full p-1 pr-2 transition-colors"
        }
      >
        <Avatar name={name} light={onDark} />
        {inSidebar && (
          <span className="line-clamp-2 min-w-0 flex-1 text-left text-sm leading-[1.125rem] font-medium wrap-anywhere">
            {name}
          </span>
        )}
        {inSidebar ? (
          <ChevronsUpDown
            aria-hidden="true"
            className="text-ink-600 size-4 shrink-0"
          />
        ) : (
          <ChevronDown
            aria-hidden="true"
            className={`size-4 shrink-0 transition-transform ${onDark ? "text-white/80" : "text-ink-600"} ${
              open ? "rotate-180" : ""
            }`}
          />
        )}
      </button>

      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label="Account"
          className={`border-ink-200 shadow-lift absolute z-50 overflow-hidden rounded-xl border bg-white ${
            inSidebar ? "inset-x-0 bottom-full mb-2" : "right-0 mt-2 w-64"
          }`}
        >
          <div className="px-3.5 py-3">
            <p className="text-ink-950 text-sm font-semibold wrap-anywhere">
              {name}
            </p>
            <p className="text-ink-600 mt-0.5 text-xs wrap-anywhere">{email}</p>
          </div>
          {plan && (
            <div className="border-ink-100 border-t p-1.5">
              <Link
                href="/plan"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="text-ink-900 hover:bg-ink-100 flex min-h-10 items-center gap-2 rounded-lg px-2 text-sm font-medium"
              >
                <Gem aria-hidden="true" className="text-aqua-700 size-4" />
                My plan
                <span className="bg-aqua-100 text-aqua-800 ml-auto rounded-full px-2 py-0.5 text-xs font-semibold">
                  {PLAN_NAMES[plan]}
                </span>
              </Link>
            </div>
          )}
          {/* The legal pages, also inside the app (QA bug list, Dec 2026). */}
          <div className="border-ink-100 border-t p-1.5">
            {[
              ["/privacy", "Privacy Policy"],
              ["/terms", "Terms of Service"],
              ["/refunds", "Refund policy"],
            ].map(([href, label]) => (
              <Link
                key={href}
                href={href}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="text-ink-700 hover:bg-ink-100 hover:text-ink-950 flex min-h-10 items-center rounded-lg px-2 text-sm"
              >
                {label}
              </Link>
            ))}
          </div>
          <div className="border-ink-100 border-t p-1.5">
            <LogoutButton redirectTo={logoutTo} />
          </div>
        </div>
      )}
    </div>
  );
}

function Avatar({
  name,
  light = false,
}: {
  name: string;
  /** Mint on dark backgrounds (the sidebar). */
  light?: boolean;
}) {
  return (
    // The initials are drawn by CSS, not text: the button's name is the person's name, and
    // checks that compare it with the visible text then see no stray letters.
    <span
      aria-hidden="true"
      data-initials={initials(name)}
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-semibold before:content-[attr(data-initials)] ${
        light
          ? "text-ink-950 from-[#e4f2fb] to-[#a9d0e8]"
          : "from-aqua-500 to-aqua-700 text-white"
      } ${light ? "size-9 text-[13px]" : "size-10 text-sm"}`}
    />
  );
}
