"use client";

import { ChevronDown, UserRound } from "lucide-react";
import Link from "next/link";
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
 * Avatar button in the header. Opens a small menu with the signed-in user's name, email, a link
 * to their profile and a Log out action. Closes on Escape, on a click outside, or when focus leaves the menu.
 */
export function ProfileMenu({
  name,
  email,
  placement = "header",
  account = { href: "/profile", label: "Your profile" },
  logoutTo,
}: {
  name: string;
  email: string;
  /** The account link in the menu. */
  account?: { href: string; label: string };
  /** Where to go after logging out. */
  logoutTo?: string;
  /**
   * "sidebar": a wide button at the foot of the dark sidebar; the menu opens upwards.
   * "darkHeader": a small light button on a dark top bar.
   */
  placement?: "header" | "sidebar" | "darkHeader";
}) {
  const inSidebar = placement === "sidebar";
  const onDark = placement !== "header";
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
            ? "flex w-full items-center justify-between gap-2 rounded-full bg-black/25 p-2 pr-4 text-white transition-colors hover:bg-black/35"
            : onDark
              ? "flex items-center gap-1.5 rounded-full p-1 pr-2 text-white transition-colors hover:bg-white/10"
              : "hover:bg-ink-100 flex items-center gap-1.5 rounded-full p-1 pr-2 transition-colors"
        }
      >
        <Avatar name={name} light={onDark} />
        {inSidebar && (
          <span className="min-w-0 flex-1 truncate text-left text-sm font-semibold">
            {name}
          </span>
        )}
        <ChevronDown
          aria-hidden="true"
          className={`size-4 shrink-0 transition-transform ${onDark ? "text-white/80" : "text-ink-600"} ${
            open !== inSidebar ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label="Account"
          className={`border-ink-100 absolute z-50 w-72 overflow-hidden rounded-2xl border bg-white shadow-xl shadow-black/10 ${
            inSidebar ? "bottom-full left-0 mb-2" : "right-0 mt-2"
          }`}
        >
          <div className="flex items-center gap-3 px-4 py-4">
            <Avatar name={name} large />
            <div className="min-w-0">
              <p className="text-ink-950 truncate font-semibold">{name}</p>
              <p className="text-ink-600 truncate text-sm">{email}</p>
            </div>
          </div>
          <div className="border-ink-100 space-y-0.5 border-t p-2">
            <Link
              href={account.href}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="text-ink-900 hover:bg-ink-100 focus-visible:bg-ink-100 flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 text-sm font-semibold"
            >
              <UserRound aria-hidden="true" className="size-4" />
              {account.label}
            </Link>
            <LogoutButton redirectTo={logoutTo} />
          </div>
        </div>
      )}
    </div>
  );
}

function Avatar({
  name,
  large = false,
  light = false,
}: {
  name: string;
  large?: boolean;
  /** Mint on dark backgrounds (the sidebar). */
  light?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-semibold ${
        light
          ? "text-ink-950 from-[#e4fbf2] to-[#a9e8d4]"
          : "from-aqua-500 to-aqua-700 text-white"
      } ${large ? "size-11 text-base" : "size-10 text-sm"}`}
    >
      {initials(name)}
    </span>
  );
}
