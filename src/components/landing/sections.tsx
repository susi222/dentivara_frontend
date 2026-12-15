import { Check, ShieldCheck } from "lucide-react";
import { siteConfig } from "@/content/site";
import {
  audience,
  faqs,
  howItWorks,
  intakeTopics,
  plans,
  principles,
} from "@/content/landing";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow, Section } from "@/components/ui/section";
import { ToothMark } from "@/components/layout/logo";
import {
  ChecklistIllustration,
  CrystalToothDecoration,
  DentalIllustration,
  JourneyIllustration,
  ProfileIllustration,
  QuestionsIllustration,
  ShortlistIllustration,
  TrackerIllustration,
} from "./dental-illustration";

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="bg-enamel relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="bg-dots absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]"
      />
      <div
        aria-hidden="true"
        className="bg-aqua-100 absolute -top-32 -right-24 size-[34rem] rounded-full blur-3xl"
      />
      <div
        aria-hidden="true"
        className="bg-aqua-100/60 absolute -bottom-40 -left-32 size-[28rem] rounded-full blur-3xl"
      />

      <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-5 pt-28 pb-16 sm:px-8 md:pt-32 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-12 lg:pt-32 lg:pb-20">
        <div>
          <p className="animate-fade-up border-aqua-300/60 text-aqua-700 inline-flex items-center gap-2 rounded-full border bg-white/80 py-1.5 pr-4 pl-2 text-sm font-semibold backdrop-blur">
            <span className="bg-aqua-700 flex size-6 items-center justify-center rounded-full text-white">
              <ToothMark className="size-3.5" />
            </span>
            {siteConfig.launchLabel}
          </p>
          <h1
            id="hero-title"
            className="animate-fade-up font-display text-ink-900 mt-6 text-[2.6rem] leading-[1.04] font-medium tracking-tight text-balance [animation-delay:80ms] sm:text-6xl lg:text-[4.25rem]"
          >
            A <em className="text-aqua-700">clear path</em> to U.S.
            advanced-standing dental programs
          </h1>
          <p className="animate-fade-up text-ink-600 mt-6 max-w-xl text-lg leading-relaxed [animation-delay:160ms] sm:text-xl">
            DentiVara helps internationally trained dentists organize their
            profile, understand what to do next, and track every school and
            deadline, all in one place.
          </p>
          <div className="animate-fade-up mt-9 flex flex-col gap-3 [animation-delay:240ms] sm:flex-row">
            <ButtonLink href="#plans" arrow>
              See plans and early access
            </ButtonLink>
            <ButtonLink href="#how-it-works" variant="secondary">
              How it works
            </ButtonLink>
          </div>
          <p className="animate-fade-up text-ink-600 mt-6 flex items-center gap-2 text-sm [animation-delay:320ms]">
            <ShieldCheck aria-hidden="true" className="text-aqua-700 size-4" />
            Independent planning tool. No admission predictions or guarantees.
          </p>
        </div>

        <DentalIllustration />
      </div>
    </section>
  );
}

export function IntakeStrip() {
  return (
    <section
      aria-label="What you can organize"
      className="bg-ink-900 text-white"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-5 py-7 sm:px-8 lg:flex-row lg:items-center lg:gap-8">
        <p className="text-aqua-300 shrink-0 text-sm font-semibold tracking-[0.14em] uppercase">
          Everything in one place
        </p>
        <ul className="flex flex-wrap gap-2.5">
          {intakeTopics.map((t) => (
            <li
              key={t}
              className="text-ink-100 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm font-medium"
            >
              {t}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function WhoWeHelp() {
  return (
    <section
      id="who-we-help"
      aria-labelledby="who-we-help-title"
      className="bg-enamel"
    >
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-12 sm:px-8 md:py-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Eyebrow>Who we help</Eyebrow>
          <h2
            id="who-we-help-title"
            className="reveal font-display mt-4 text-3xl leading-[1.1] font-medium tracking-tight text-balance sm:text-4xl md:text-5xl"
          >
            {audience.heading}
          </h2>
          <p className="reveal text-ink-600 mt-3 text-lg leading-relaxed">
            {audience.intro}
          </p>
          <div className="reveal mt-6 max-w-md">
            <JourneyIllustration />
          </div>
        </div>

        <ul className="space-y-3">
          {audience.points.map(({ title, body, icon: Icon }, i) => (
            <li
              key={title}
              className="reveal group border-ink-100 shadow-soft hover:shadow-lift flex gap-4 rounded-3xl border bg-white p-5 transition-all duration-300 hover:-translate-y-1 sm:p-6"
            >
              <span className="bg-aqua-100 text-aqua-700 group-hover:bg-aqua-700 flex size-14 shrink-0 items-center justify-center rounded-2xl transition-colors group-hover:text-white">
                <Icon aria-hidden="true" className="size-7" />
              </span>
              <div>
                <p className="text-ink-600 text-xs font-semibold tracking-[0.14em] uppercase">
                  0{i + 1}
                </p>
                <h3 className="font-display mt-1 text-2xl font-medium">
                  {title}
                </h3>
                <p className="text-ink-600 mt-2 leading-relaxed">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const stepVisuals = [
  ProfileIllustration,
  ChecklistIllustration,
  ShortlistIllustration,
  TrackerIllustration,
];

export function HowItWorks() {
  return (
    <Section
      id="how-it-works"
      eyebrow="How it works"
      title="From scattered tasks to a clear plan"
      intro="Four simple steps keep your preparation organized."
      tone="sand"
    >
      <ol className="grid gap-4 md:grid-cols-2">
        {howItWorks.map(({ title, body }, i) => {
          const Visual = stepVisuals[i];
          return (
            <li
              key={title}
              className="reveal shadow-soft flex flex-col overflow-hidden rounded-[2rem] border border-white bg-white/70 p-2.5 backdrop-blur"
            >
              <div
                aria-hidden="true"
                className="from-aqua-50 to-sand-200/60 relative flex min-h-48 items-center justify-center rounded-3xl bg-gradient-to-br p-4"
              >
                <div className="w-full max-w-sm">
                  <Visual />
                </div>
              </div>
              <div className="flex gap-4 p-4 sm:p-5">
                <span className="font-display text-aqua-600/70 text-5xl leading-none font-medium italic">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-display text-2xl font-medium">{title}</h3>
                  <p className="text-ink-600 mt-2 leading-relaxed">{body}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}

export function Plans() {
  return (
    <Section
      id="plans"
      eyebrow="Plans"
      title="Start free. Upgrade only if it helps."
      intro="Pilot pricing for early access. Third-party school and exam fees are not included."
    >
      <ul className="grid items-stretch gap-4 lg:grid-cols-3">
        {plans.map((p) => (
          <li
            key={p.name}
            className={`reveal relative flex flex-col overflow-hidden rounded-[2rem] p-6 transition-transform duration-300 hover:-translate-y-1 ${
              p.highlighted
                ? "bg-ink-900 shadow-lift text-white"
                : "border-ink-100 shadow-soft border bg-white"
            }`}
          >
            {p.highlighted && (
              <>
                <div
                  aria-hidden="true"
                  className="bg-aqua-500/30 absolute -top-24 -right-24 size-64 rounded-full blur-3xl"
                />
                <p className="bg-aqua-400 text-ink-950 absolute top-5 right-5 rounded-full px-3 py-1 text-xs font-bold tracking-wide uppercase">
                  Pilot
                </p>
              </>
            )}
            <h3 className="font-display relative text-2xl font-medium">
              {p.name}
            </h3>
            <p className="relative mt-3 flex items-baseline gap-2">
              <span className="font-display text-5xl font-medium tracking-tight">
                {p.price}
              </span>
              {p.cadence && (
                <span
                  className={`text-sm ${p.highlighted ? "text-ink-300" : "text-ink-600"}`}
                >
                  {p.cadence}
                </span>
              )}
            </p>
            <p
              className={`relative mt-3 text-sm font-semibold ${p.highlighted ? "text-aqua-300" : "text-aqua-700"}`}
            >
              {p.status}
            </p>
            <hr
              className={`relative my-4 ${p.highlighted ? "border-white/15" : "border-ink-100"}`}
            />
            <ul className="relative space-y-2.5">
              {p.features.map((f) => (
                <li key={f} className="flex gap-3">
                  <span
                    className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full ${p.highlighted ? "bg-aqua-400 text-ink-950" : "bg-aqua-100 text-aqua-700"}`}
                  >
                    <Check
                      aria-hidden="true"
                      className="size-3"
                      strokeWidth={3.5}
                    />
                  </span>
                  <span
                    className={p.highlighted ? "text-ink-100" : "text-ink-700"}
                  >
                    {f}
                  </span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <p className="text-ink-600 mt-5 text-sm">
        Prices are pilot values and may change before launch.
      </p>
    </Section>
  );
}

export function Principles() {
  return (
    <section
      id="trust"
      aria-labelledby="trust-title"
      className="bg-ink-950 relative overflow-hidden text-white"
    >
      <div
        aria-hidden="true"
        className="bg-dots-light absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
      />
      <div
        aria-hidden="true"
        className="bg-aqua-500/20 absolute -top-40 -left-40 size-[36rem] rounded-full blur-3xl"
      />
      <div className="relative mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 md:py-16">
        <div className="max-w-3xl">
          <Eyebrow dark>Our principles</Eyebrow>
          <h2
            id="trust-title"
            className="reveal font-display mt-4 text-3xl leading-[1.1] font-medium tracking-tight text-balance sm:text-4xl md:text-5xl"
          >
            Built on trust and <em className="text-aqua-300">transparency</em>
          </h2>
        </div>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {principles.map(({ title, body, icon: Icon }) => (
            <li
              key={title}
              className="reveal rounded-3xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur transition-colors duration-300 hover:bg-white/[0.08]"
            >
              <span className="bg-aqua-400/15 text-aqua-300 flex size-12 items-center justify-center rounded-2xl">
                <Icon aria-hidden="true" className="size-6" />
              </span>
              <h3 className="font-display mt-3 text-2xl font-medium">
                {title}
              </h3>
              <p className="text-ink-300 mt-2 leading-relaxed">{body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="bg-enamel">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-12 sm:px-8 md:py-16 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Eyebrow>FAQ</Eyebrow>
          <h2
            id="faq-title"
            className="reveal font-display mt-4 text-3xl leading-[1.1] font-medium tracking-tight text-balance sm:text-4xl md:text-5xl"
          >
            Frequently asked questions
          </h2>
          <div className="reveal mt-8 hidden max-w-xs lg:block">
            <QuestionsIllustration />
          </div>
        </div>

        <div className="space-y-2">
          {faqs.map((f) => (
            <details
              key={f.q}
              className="group border-ink-100 shadow-soft open:border-aqua-300 open:bg-aqua-50/50 rounded-3xl border bg-white px-6 py-1 transition-colors"
            >
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-2.5 text-base font-semibold sm:text-lg marker:hidden [&::-webkit-details-marker]:hidden">
                {f.q}
                <span
                  aria-hidden="true"
                  className="bg-ink-100 text-ink-900 group-open:bg-aqua-700 flex size-8 shrink-0 items-center justify-center rounded-full text-xl leading-none transition-transform duration-300 group-open:rotate-45 group-open:text-white"
                >
                  +
                </span>
              </summary>
              <p className="text-ink-600 pb-4 leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section
      aria-labelledby="cta-title"
      className="bg-enamel px-3 pb-3 sm:px-6 sm:pb-6"
    >
      <div className="from-ink-900 via-ink-800 to-aqua-700 relative mx-auto w-full max-w-6xl overflow-hidden rounded-[2rem] bg-gradient-to-br px-6 py-9 text-center text-white sm:px-10 md:py-11">
        <div
          aria-hidden="true"
          className="bg-dots-light absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_80%)]"
        />
        <div
          aria-hidden="true"
          className="absolute -right-4 -bottom-14 w-32 rotate-[-12deg] opacity-20 sm:w-40"
        >
          <CrystalToothDecoration />
        </div>
        <div
          aria-hidden="true"
          className="absolute -top-14 -left-6 hidden w-36 rotate-12 opacity-10 sm:block"
        >
          <CrystalToothDecoration />
        </div>
        <div className="relative">
          <h2
            id="cta-title"
            className="font-display mx-auto max-w-3xl text-2xl leading-[1.15] font-medium tracking-tight text-balance sm:text-4xl"
          >
            Preparing for the next application cycle?
          </h2>
          <p className="text-aqua-100 mx-auto mt-3 max-w-2xl text-base sm:text-lg">
            Early access opens in February 2027. Review the plans and see how
            DentiVara can organize your path.
          </p>
          <div className="mt-6 flex justify-center">
            <ButtonLink href="#plans" variant="onDark" arrow>
              Review the plans
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
