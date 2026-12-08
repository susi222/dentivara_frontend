export const siteConfig = {
  // Working name: pending name and IP clearance. Change here only.
  name: "DentiVara",
  tagline: "Your admissions plan for U.S. advanced-standing dental programs",
  description:
    "DentiVara helps internationally trained dentists organize their path to advanced-standing DDS and DMD programs in the United States with a clear readiness checklist, school information from official sources and application tracking.",
  launchLabel: "Early access: February 2027",
  disclaimer:
    "Independent education and admissions planning platform. Not affiliated with ADEA, CAAPID, or any dental school. All admissions decisions are made by schools. Requirements and deadlines must be verified with official program sources. No admission is guaranteed.",
} as const;

export const navLinks = [
  { href: "/#who-we-help", label: "Who we help" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#plans", label: "Plans" },
  { href: "/#faq", label: "FAQ" },
] as const;
