import type { Metadata } from "next";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import {
  Faq,
  FinalCta,
  Hero,
  HowItWorks,
  IntakeStrip,
  Plans,
  Principles,
  WhoWeHelp,
} from "@/components/landing/sections";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <a
        href="#main"
        className="focus:text-ink-900 focus:shadow-lift sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-white focus:px-5 focus:py-2.5 focus:font-semibold"
      >
        Skip to main content
      </a>
      <Header />
      <main id="main" className="-mt-[4.75rem]">
        <Hero />
        <IntakeStrip />
        <WhoWeHelp />
        <HowItWorks />
        <Plans />
        <Principles />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
