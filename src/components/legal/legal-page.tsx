import { House } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/footer";
import { Logo } from "@/components/layout/logo";
import { legal } from "@/content/legal";

export type LegalHeading = { id: string; title: string; n: number };

/**
 * Numbers a page's sections in order, for the contents list and the headings:
 * `const s = legalSections({ "who-we-are": "Who we are", ... })`, then `<LegalSection {...s["who-we-are"]}>`.
 */
export function legalSections<K extends string>(titles: Record<K, string>) {
  const out = {} as Record<K, LegalHeading>;
  (Object.keys(titles) as K[]).forEach((id, i) => {
    out[id] = { id, title: titles[id], n: i + 1 };
  });
  return out;
}

/**
 * Privacy Policy, Terms of Service and About: open to everyone, signed in or not. A plain
 * reading page with the logo, a way home, a short summary, a numbered contents list, another
 * page to read and the site footer.
 */
export function LegalPage({
  title,
  intro,
  summary,
  sections,
  other,
  showUpdated = true,
  children,
}: {
  title: string;
  intro: ReactNode;
  /** The key points in plain words, shown in a box before the details. */
  summary: ReactNode[];
  sections: Record<string, LegalHeading>;
  other: { href: string; label: string };
  /** "Last updated" under the title (the legal pages' date). */
  showUpdated?: boolean;
  children: ReactNode;
}) {
  return (
    <>
      <header className="border-ink-100 border-b bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <Logo />
          <Link
            href="/"
            className="text-ink-700 hover:bg-ink-100 hover:text-ink-900 inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold"
          >
            <House aria-hidden="true" className="size-4" />
            Back to home
          </Link>
        </div>
      </header>
      <main id="main" className="bg-sand flex-1">
        <article className="text-ink-800 mx-auto max-w-3xl px-5 py-10 leading-relaxed sm:px-8 sm:py-14">
          {legal.draft && (
            <p
              role="note"
              className="border-coral-500/40 bg-coral-100 text-coral-700 mb-8 rounded-2xl border px-4 py-3 text-sm"
            >
              <strong>Draft.</strong> This page is being reviewed before
              DentiVara launches and may change. Details in square brackets are
              still to be confirmed.
            </p>
          )}
          <h1 className="font-display text-ink-950 text-4xl font-semibold tracking-tight sm:text-5xl">
            {title}
          </h1>
          {showUpdated && (
            <p className="text-ink-600 mt-3 text-sm">
              Last updated: {legal.lastUpdated}
            </p>
          )}
          <div className="text-ink-900 mt-6 text-lg">{intro}</div>

          <section
            aria-labelledby="key-points"
            className="border-aqua-300 mt-8 rounded-2xl border bg-white p-5 sm:p-6"
          >
            <h2 id="key-points" className="text-ink-950 text-lg font-semibold">
              Key points
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              {summary.map((point, i) => (
                <li key={i}>{point}</li>
              ))}
            </ul>
          </section>

          <nav
            aria-labelledby="contents"
            className="border-ink-100 mt-8 border-y py-6"
          >
            <h2 id="contents" className="text-ink-950 text-lg font-semibold">
              Contents
            </h2>
            <ol className="mt-3 grid gap-x-8 gap-y-1.5 sm:grid-cols-2">
              {Object.values(sections).map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="text-aqua-700 hover:text-ink-950 underline-offset-2 hover:underline"
                  >
                    {s.n}. {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="mt-2">{children}</div>
          <p className="border-ink-100 mt-12 border-t pt-6 text-sm">
            See also our{" "}
            <Link
              href={other.href}
              className="text-aqua-700 font-semibold underline underline-offset-2"
            >
              {other.label}
            </Link>
            .
          </p>
        </article>
      </main>
      <Footer />
    </>
  );
}

/** A section: heading plus its text. */
export function LegalSection({
  id,
  title,
  n,
  children,
}: LegalHeading & { children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-10">
      <h2
        id={id}
        className="font-display text-ink-950 scroll-mt-6 text-2xl font-semibold tracking-tight"
      >
        {n}. {title}
      </h2>
      <div className="[&_h3]:text-ink-950 mt-3 space-y-3 [&_h3]:pt-2 [&_h3]:font-semibold [&_li]:mt-1.5 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-6">
        {children}
      </div>
    </section>
  );
}

/** A simple table that scrolls sideways on narrow screens instead of squashing. */
export function LegalTable({
  caption,
  head,
  rows,
}: {
  caption: string;
  head: string[];
  rows: ReactNode[][];
}) {
  return (
    // Focusable and named, so keyboard users can scroll it sideways on a phone.
    <div
      role="region"
      aria-label={caption}
      tabIndex={0}
      className="border-ink-100 focus-visible:outline-aqua-700 overflow-x-auto rounded-2xl border bg-white focus-visible:outline-2"
    >
      <table className="w-full min-w-[36rem] text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-sand text-ink-950">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className="px-4 py-3 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-ink-100 divide-y">
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j} className="px-4 py-3 align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** An email address as a mail link, or the plain placeholder while it is not decided. */
export function Email({ address }: { address: string }) {
  if (address.startsWith("[")) return <strong>{address}</strong>;
  return (
    <a
      href={`mailto:${address}`}
      className="text-aqua-700 font-semibold underline underline-offset-2"
    >
      {address}
    </a>
  );
}
