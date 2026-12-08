"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { navLinks } from "@/content/site";
import { buttonClass } from "@/components/ui/button";
import { Logo } from "./logo";

export function Header() {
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
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
      <div className="shadow-soft mx-auto max-w-6xl rounded-3xl border border-white/60 bg-white/80 backdrop-blur-xl md:rounded-full">
        <div className="flex h-16 items-center justify-between pr-2 pl-4 sm:pl-6 md:pr-2.5">
          <Logo />

          <nav
            aria-label="Primary"
            className="hidden items-center gap-1 md:flex"
          >
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="text-ink-700 hover:bg-ink-100 hover:text-ink-900 rounded-full px-4 py-2 text-[15px] font-medium transition-colors"
              >
                {l.label}
              </a>
            ))}
            <Link
              href="/login"
              className="text-ink-700 hover:bg-ink-100 hover:text-ink-900 rounded-full px-3 py-2 text-[15px] font-medium transition-colors"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className={buttonClass("secondary", "min-h-11 px-4 py-2")}
            >
              Sign up
            </Link>
            <a
              href="#plans"
              className={buttonClass("primary", "ml-2 min-h-11 px-5 py-2")}
            >
              See plans
            </a>
          </nav>

          <button
            type="button"
            className="text-ink-900 hover:bg-ink-100 inline-flex size-11 items-center justify-center rounded-full md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>

        {open && (
          <nav
            id="mobile-menu"
            aria-label="Mobile"
            className="border-ink-100 border-t px-4 pt-2 pb-4 md:hidden"
          >
            <ul className="flex flex-col">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="text-ink-900 hover:bg-ink-100 block rounded-xl px-3 py-3.5 text-lg font-medium"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <a
              href="#plans"
              onClick={() => setOpen(false)}
              className={buttonClass("primary", "mt-3 w-full")}
            >
              See plans
            </a>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Link
                href="/login"
                className={buttonClass("secondary", "w-full")}
              >
                Log in
              </Link>
              <Link
                href="/register"
                className={buttonClass("secondary", "w-full")}
              >
                Sign up
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
