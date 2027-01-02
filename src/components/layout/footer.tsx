import Link from "next/link";
import { navLinks, siteConfig } from "@/content/site";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="bg-ink-950 text-ink-300 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="bg-aqua-500/10 absolute -top-40 left-1/2 size-[32rem] -translate-x-1/2 rounded-full blur-3xl"
      />
      <div className="relative mx-auto w-full max-w-6xl px-5 py-8 sm:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:justify-between">
          <div className="max-w-md">
            <Logo onDark />
            <p className="mt-3 text-sm leading-relaxed">{siteConfig.tagline}</p>
          </div>
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-12 gap-y-1">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className="inline-block py-1.5 transition-colors hover:text-white"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <hr className="my-6 border-white/10" />
        <p className="max-w-4xl text-xs leading-relaxed" id="disclaimer">
          {siteConfig.disclaimer}
        </p>
        <p className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <Link
            href="/about"
            className="inline-flex min-h-11 -my-2.5 items-center underline-offset-2 hover:text-white hover:underline"
          >
            About us
          </Link>
          <Link
            href="/privacy"
            className="inline-flex min-h-11 -my-2.5 items-center underline-offset-2 hover:text-white hover:underline"
          >
            Privacy Policy
          </Link>
          <Link
            href="/terms"
            className="inline-flex min-h-11 -my-2.5 items-center underline-offset-2 hover:text-white hover:underline"
          >
            Terms of Service
          </Link>
          <Link
            href="/refunds"
            className="inline-flex min-h-11 -my-2.5 items-center underline-offset-2 hover:text-white hover:underline"
          >
            Refund policy
          </Link>
          <span>© {siteConfig.name} (working name)</span>
        </p>
      </div>
    </footer>
  );
}
