import type { ReactNode } from "react";

type Props = {
  id: string;
  title: ReactNode;
  eyebrow?: string;
  intro?: string;
  tone?: "enamel" | "sand" | "dark";
  align?: "left" | "center";
  children: ReactNode;
};

const tones = {
  enamel: "bg-enamel text-ink-900",
  sand: "bg-sand text-ink-900",
  dark: "bg-ink-950 text-white",
};

export function Eyebrow({
  children,
  dark = false,
}: {
  children: ReactNode;
  dark?: boolean;
}) {
  return (
    <p
      className={`inline-flex items-center gap-2 text-sm font-semibold tracking-[0.14em] uppercase ${dark ? "text-aqua-300" : "text-aqua-700"}`}
    >
      <span
        aria-hidden="true"
        className={`h-px w-8 ${dark ? "bg-aqua-300" : "bg-aqua-700"}`}
      />
      {children}
    </p>
  );
}

export function Section({
  id,
  title,
  eyebrow,
  intro,
  tone = "enamel",
  align = "left",
  children,
}: Props) {
  const dark = tone === "dark";
  const center = align === "center";
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`relative overflow-hidden ${tones[tone]}`}
    >
      <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 md:py-28">
        <div className={`max-w-3xl ${center ? "mx-auto text-center" : ""}`}>
          {eyebrow && <Eyebrow dark={dark}>{eyebrow}</Eyebrow>}
          <h2
            id={`${id}-title`}
            className="reveal font-display mt-4 text-3xl leading-[1.1] font-medium tracking-tight text-balance sm:text-4xl md:text-5xl"
          >
            {title}
          </h2>
          {intro && (
            <p
              className={`reveal mt-5 text-lg leading-relaxed ${dark ? "text-ink-300" : "text-ink-600"}`}
            >
              {intro}
            </p>
          )}
        </div>
        <div className="mt-14">{children}</div>
      </div>
    </section>
  );
}
